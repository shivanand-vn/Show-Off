import { TechDistrict, BuildingType, ArchitectureRecipe } from "../types/index.js";

export type GitHubInput = {
  repos_count: number;
  stars_total: number;
  forks_total: number;
  followers: number;
  following: number;
  contributions_last_year: number;
  organizations_count: number;
  languages_count: number;
};

export const GH_WEIGHTS = {
  repos: 4,
  stars: 3,
  forks: 3,
  followers: 5,
  following: 0.5,
  contributions: 0.8,
  orgs: 30,
  languages: 15,
};

export function computeGithubScore(g: GitHubInput): number {
  const w = GH_WEIGHTS;
  return Math.round(
    g.repos_count * w.repos +
      g.stars_total * w.stars +
      g.forks_total * w.forks +
      g.followers * w.followers +
      g.following * w.following +
      g.contributions_last_year * w.contributions +
      g.organizations_count * w.orgs +
      g.languages_count * w.languages,
  );
}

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

export const BUILDING_FOR_LEVEL: Record<number, BuildingType> = {
  1: "small_office",
  2: "tech_hub",
  3: "corporate_tower",
  4: "skyscraper",
  5: "mega_tower",
  6: "landmark",
};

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

const LANG_TO_DISTRICT: Record<string, TechDistrict> = {
  javascript: "frontend",
  typescript: "frontend",
  html: "frontend",
  css: "frontend",
  scss: "frontend",
  vue: "frontend",
  svelte: "frontend",
  python: "backend",
  java: "backend",
  kotlin: "backend",
  ruby: "backend",
  php: "backend",
  "c#": "backend",
  go: "backend",
  elixir: "backend",
  scala: "backend",
  jupyter: "ai",
  "jupyter notebook": "ai",
  cuda: "ai",
  swift: "mobile",
  "objective-c": "mobile",
  dart: "mobile",
  dockerfile: "devops",
  hcl: "devops",
  shell: "devops",
  makefile: "devops",
  nix: "devops",
  r: "data",
  sql: "data",
  plpgsql: "data",
  c: "systems",
  "c++": "systems",
  rust: "systems",
  zig: "systems",
  assembly: "systems",
  solidity: "security",
};

const TOPIC_TO_DISTRICT: Record<string, TechDistrict> = {
  ai: "ai",
  ml: "ai",
  "machine-learning": "ai",
  llm: "ai",
  security: "security",
  cybersecurity: "security",
  infosec: "security",
  devops: "devops",
  kubernetes: "devops",
  docker: "devops",
  mobile: "mobile",
  ios: "mobile",
  android: "mobile",
  frontend: "frontend",
  react: "frontend",
  vue: "frontend",
  backend: "backend",
  api: "backend",
  data: "data",
  analytics: "data",
  "open-source": "opensource",
  oss: "opensource",
};

export function pickTechDistrict(
  languages: Record<string, number>,
  topics: string[] = [],
  stars = 0,
  forks = 0,
): TechDistrict {
  const tally: Record<string, number> = {};
  const add = (d: TechDistrict, w: number) => {
    tally[d] = (tally[d] ?? 0) + w;
  };

  for (const [lang, bytes] of Object.entries(languages)) {
    const d = LANG_TO_DISTRICT[lang.toLowerCase()];
    if (d) add(d, Math.log2(bytes + 2));
  }
  for (const t of topics) {
    const d = TOPIC_TO_DISTRICT[t.toLowerCase()];
    if (d) add(d, 3);
  }
  if (stars + forks > 500) add("opensource", 4);

  let best: TechDistrict = "general";
  let bestScore = 0;
  for (const [d, s] of Object.entries(tally)) {
    if (s > bestScore) {
      best = d as TechDistrict;
      bestScore = s;
    }
  }
  return best;
}

const LANG_HUE: Record<string, number> = {
  javascript: 50,
  typescript: 210,
  python: 220,
  java: 20,
  ruby: 350,
  go: 190,
  rust: 15,
  c: 260,
  "c++": 260,
  "c#": 280,
  kotlin: 30,
  swift: 25,
  dart: 195,
  php: 240,
  html: 15,
  css: 200,
  shell: 100,
  solidity: 240,
};

export function architectureFor(input: {
  stars: number;
  forks: number;
  followers: number;
  contributions: number;
  repos: number;
  primaryLanguage: string | null;
  languages: Record<string, number>;
  topics: string[];
  hardLangs: string[];
  aiRepos: number;
  activeStreakDays: number;
  pinnedCount: number;
}): ArchitectureRecipe {
  const magnitude =
    Math.log2(input.stars + 1) * 12 +
    Math.log2(input.followers + 1) * 10 +
    Math.log2(input.contributions + 1) * 6;
  const height = Math.max(20, Math.min(320, 20 + magnitude));
  const footprint = 32 + Math.min(60, Math.log2(input.repos + 1) * 12);
  const spires = Math.min(3, Math.floor(input.hardLangs.length / 2));
  const antennae = Math.min(3, Math.floor(input.aiRepos / 3));

  const totalBytes = Object.values(input.languages).reduce((a, b) => a + b, 0) || 1;
  const feBytes = Object.entries(input.languages).reduce((acc, [k, v]) => {
    return LANG_TO_DISTRICT[k.toLowerCase()] === "frontend" ? acc + v : acc;
  }, 0);
  const glassRatio = Math.min(1, feBytes / totalBytes);

  const beacon = input.activeStreakDays >= 7;
  const bannerHue = input.primaryLanguage
    ? LANG_HUE[input.primaryLanguage.toLowerCase()] ?? hashHue(input.primaryLanguage)
    : 275;

  return {
    height,
    footprint,
    spires,
    antennae,
    glassRatio,
    beacon,
    bannerHue,
    landmarks: Math.min(4, input.pinnedCount),
  };
}

function hashHue(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h % 360;
}
