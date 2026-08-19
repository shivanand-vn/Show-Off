import { Response } from "express";
import { db } from "../db/index.js";
import { AuthRequest } from "../middleware/auth.middleware.js";
import { CityProfile, PlacedBuilding, TechDistrict } from "../types/index.js";
import { HEIGHT_FOR_LEVEL } from "../services/scoring.service.js";

export const BLOCK_SIZE = 220;
export const DISTRICT_RADIUS = 2900;
export const HERO_PLOT = 360;

export const DISTRICT_LIST: TechDistrict[] = [
  "frontend",
  "backend",
  "ai",
  "devops",
  "mobile",
  "security",
  "opensource",
  "data",
  "systems",
  "general",
];

function districtCenter(d: TechDistrict): { x: number; z: number } {
  const idx = DISTRICT_LIST.indexOf(d);
  const angle = (idx * 2 * Math.PI) / 10;
  return { x: Math.cos(angle) * DISTRICT_RADIUS, z: Math.sin(angle) * DISTRICT_RADIUS };
}

function snapPlot(v: number): number {
  return Math.round(v / BLOCK_SIZE) * BLOCK_SIZE;
}

function makeRng(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fnvHue(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h % 360;
}

function placeBuildings(profiles: CityProfile[]): PlacedBuilding[] {
  const used = new Set<string>();
  const out: PlacedBuilding[] = [];

  const me = profiles.find((p) => p.is_me);
  if (me) {
    used.add("0,0");
    const arch = me.architecture ?? {};
    out.push({
      ...me,
      x: 0,
      z: 0,
      width: 100,
      depth: 100,
      height: Math.max(240, arch.height ?? HEIGHT_FOR_LEVEL[me.level] ?? 200) * 1.4,
      rotation: 0,
    });
  }

  // Ring 1 & 2: Followers & Following
  const followers = profiles.filter((p) => !p.is_me && p.is_neighbor === "follower");
  const following = profiles.filter((p) => !p.is_me && p.is_neighbor === "following");

  function placeRing(list: CityProfile[], ring: number) {
    const R = ring * BLOCK_SIZE;
    const count = list.length;
    if (!count) return;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const px = snapPlot(Math.cos(angle) * R);
      const pz = snapPlot(Math.sin(angle) * R);
      const key = `${px},${pz}`;
      if (used.has(key) || Math.hypot(px, pz) < HERO_PLOT) continue;
      used.add(key);
      out.push(buildAt(list[i], px, pz));
    }
  }
  placeRing(followers.slice(0, 32), 2);
  placeRing(following.slice(0, 40), 3);

  // Other citizens in their respective tech districts
  const rest = profiles.filter(
    (p) => !p.is_me && !p.is_neighbor && !out.some((o) => o.user_id === p.user_id),
  );
  const byDistrict = new Map<TechDistrict, CityProfile[]>();
  for (const p of rest) {
    const l = byDistrict.get(p.district) ?? [];
    l.push(p);
    byDistrict.set(p.district, l);
  }

  for (const [district, list] of byDistrict) {
    const sorted = list.sort((a, b) => b.total_score - a.total_score);
    const center = districtCenter(district);
    const rng = makeRng(`d:${district}`);
    let ring = 1;
    let placed = 0;
    while (placed < sorted.length && ring < 40) {
      const perimeter = 8 * ring;
      for (let i = 0; i < perimeter && placed < sorted.length; i++) {
        const side = Math.floor(i / (2 * ring));
        const step = i % (2 * ring);
        let dx = 0,
          dz = 0;
        if (side === 0) {
          dx = -ring + step;
          dz = -ring;
        } else if (side === 1) {
          dx = ring;
          dz = -ring + step;
        } else if (side === 2) {
          dx = ring - step;
          dz = ring;
        } else {
          dx = -ring;
          dz = ring - step;
        }
        const px = snapPlot(center.x + dx * BLOCK_SIZE + (rng() - 0.5) * 8);
        const pz = snapPlot(center.z + dz * BLOCK_SIZE + (rng() - 0.5) * 8);
        const key = `${px},${pz}`;
        if (Math.hypot(px, pz) < HERO_PLOT) continue;
        if (used.has(key)) continue;
        used.add(key);
        out.push(buildAt(sorted[placed++], px, pz));
      }
      ring++;
    }
  }

  return out;
}

function buildAt(p: CityProfile, px: number, pz: number): PlacedBuilding {
  const r = makeRng(`b:${p.user_id}`);
  const arch = p.architecture ?? {};
  const baseH = arch.height ?? HEIGHT_FOR_LEVEL[p.level] ?? 30;
  const footprint = arch.footprint ?? 36 + Math.min(60, p.level * 8) + r() * 12;
  return {
    ...p,
    x: px,
    z: pz,
    width: footprint,
    depth: footprint * (0.85 + r() * 0.3),
    height: baseH,
    rotation: Math.floor(r() * 4) * (Math.PI / 2),
  };
}

export class CityController {
  static async getCityData(req: AuthRequest, res: Response): Promise<void> {
    const meId = req.user?.id || "";

    const [profiles, buildings, scores, follows] = await Promise.all([
      db.getAllProfiles(),
      db.getAllBuildings(),
      db.getLeaderboard(200),
      meId ? db.getUserFollows(meId) : Promise.resolve([]),
    ]);

    const buildingMap = new Map(buildings.map((b) => [b.userId, b]));
    const scoreMap = new Map(scores.map((s) => [s.userId, s]));
    const followMap = new Map(follows.map((f) => [f.targetLogin.toLowerCase(), f.direction]));

    const cityProfiles: CityProfile[] = profiles.map((p) => {
      const b = buildingMap.get(p.userId);
      const s = scoreMap.get(p.userId);
      const isMe = p.userId === meId;
      const neighborDir = p.githubUsername ? followMap.get(p.githubUsername.toLowerCase()) : null;

      return {
        user_id: p.userId,
        display_name: p.displayName || p.username,
        avatar_url: p.avatarUrl,
        github_login: p.githubUsername,
        district: b?.district || "general",
        level: s?.level || 1,
        total_score: s?.totalScore || 0,
        rank_title: s?.rankTitle || "Newcomer",
        hue: fnvHue(p.userId),
        is_me: isMe,
        is_neighbor: neighborDir as any,
        architecture: b?.architecture || null,
      };
    });

    const placed = placeBuildings(cityProfiles);
    const meProfile = profiles.find((p) => p.userId === meId);

    res.json({
      buildings: placed,
      meId,
      meLogin: meProfile?.githubUsername || null,
    });
  }
}
