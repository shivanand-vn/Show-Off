import { TechDistrict, ArchitectureRecipe } from "../types";

export const RANK_TIERS = [
  { min: 0, title: "Newcomer", level: 1 },
  { min: 500, title: "Builder", level: 2 },
  { min: 1500, title: "Architect", level: 3 },
  { min: 4000, title: "Skyline Master", level: 4 },
  { min: 9000, title: "Tech Titan", level: 5 },
  { min: 18000, title: "Nexus Legend", level: 6 },
] as const;

export type RankTier = (typeof RANK_TIERS)[number];

export function rankFor(total: number): RankTier {
  let current: RankTier = RANK_TIERS[0];
  for (const t of RANK_TIERS) if (total >= t.min) current = t;
  return current;
}

export const HEIGHT_FOR_LEVEL: Record<number, number> = {
  1: 24,
  2: 48,
  3: 80,
  4: 130,
  5: 200,
  6: 300,
};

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

export const DISTRICT_META: Record<
  TechDistrict,
  { angle: number; color: string; accent: string; label: string }
> = (() => {
  const n = 10;
  const base: Record<TechDistrict, { color: string; accent: string; label: string }> = {
    frontend: { color: "#38bdf8", accent: "#bae6fd", label: "Frontend" },
    backend: { color: "#22c55e", accent: "#bbf7d0", label: "Backend" },
    ai: { color: "#a855f7", accent: "#e9d5ff", label: "AI / ML" },
    devops: { color: "#f97316", accent: "#fed7aa", label: "DevOps" },
    mobile: { color: "#ec4899", accent: "#fbcfe8", label: "Mobile" },
    security: { color: "#ef4444", accent: "#fecaca", label: "Security" },
    opensource: { color: "#f59e0b", accent: "#fde68a", label: "Open Source" },
    data: { color: "#14b8a6", accent: "#99f6e4", label: "Data" },
    systems: { color: "#8b5cf6", accent: "#ddd6fe", label: "Systems" },
    general: { color: "#94a3b8", accent: "#e2e8f0", label: "General" },
  };
  const out = {} as Record<
    TechDistrict,
    { angle: number; color: string; accent: string; label: string }
  >;
  DISTRICT_LIST.forEach((d, i) => {
    out[d] = { ...base[d], angle: (i * 2 * Math.PI) / n };
  });
  return out;
})();
