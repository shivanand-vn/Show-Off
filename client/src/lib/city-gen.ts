import { TechDistrict, PlacedBuilding, CityProfile } from "../types";
import { DISTRICT_LIST, DISTRICT_META, HEIGHT_FOR_LEVEL } from "./scoring";

export { DISTRICT_LIST, DISTRICT_META, HEIGHT_FOR_LEVEL };

export const WORLD_SIZE = 12000;
export const BLOCK_SIZE = 220;
export const ROAD_WIDTH = 28;
export const DISTRICT_RADIUS = 2900;
export const HERO_PLOT = 360;

export function districtCenter(d: TechDistrict): { x: number; z: number } {
  const { angle } = DISTRICT_META[d] || DISTRICT_META.general;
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

export type AmbientBuilding = {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  district: TechDistrict;
};

export function generateAmbient(taken: Set<string>, perDistrict = 80): AmbientBuilding[] {
  const out: AmbientBuilding[] = [];
  for (const d of DISTRICT_LIST) {
    const rng = makeRng(`amb:${d}`);
    const center = districtCenter(d);
    let placed = 0;
    let ring = 3;
    while (placed < perDistrict && ring < 14) {
      const perimeter = 8 * ring;
      for (let i = 0; i < perimeter && placed < perDistrict; i++) {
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
        const px = snapPlot(center.x + dx * BLOCK_SIZE);
        const pz = snapPlot(center.z + dz * BLOCK_SIZE);
        const key = `${px},${pz}`;
        if (Math.hypot(px, pz) < HERO_PLOT) continue;
        if (taken.has(key)) continue;
        taken.add(key);
        const r1 = rng(),
          r2 = rng(),
          r3 = rng();
        if (r3 < 0.22) {
          placed++;
          continue;
        }
        out.push({
          x: px,
          z: pz,
          width: 30 + r1 * 60,
          depth: 30 + r2 * 60,
          height: 18 + r1 * 120 + (rng() > 0.9 ? 80 : 0),
          district: d,
        });
        placed++;
      }
      ring++;
    }
  }
  return out;
}
