export type TechDistrict =
  | "frontend"
  | "backend"
  | "ai"
  | "devops"
  | "mobile"
  | "security"
  | "opensource"
  | "data"
  | "systems"
  | "general";

export type BuildingType =
  | "small_office"
  | "tech_hub"
  | "corporate_tower"
  | "skyscraper"
  | "mega_tower"
  | "landmark";

export type ArchitectureRecipe = {
  height: number;
  footprint: number;
  spires: number;
  antennae: number;
  glassRatio: number;
  beacon: boolean;
  bannerHue: number;
  landmarks: number;
};

export type IUser = {
  id: string;
  email: string;
  passwordHash: string;
  role: "admin" | "moderator" | "user";
  createdAt: Date;
  updatedAt: Date;
};

export type IProfile = {
  userId: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  githubUsername: string | null;
  linkedinUrl: string | null;
  leetcodeUsername: string | null;
  onboardingCompleted: boolean;
  onboardingStep: number;
  createdAt: Date;
  updatedAt: Date;
};

export type IGithubStats = {
  userId: string;
  username: string;
  reposCount: number;
  starsTotal: number;
  forksTotal: number;
  followers: number;
  following: number;
  contributionsLastYear: number;
  topLanguages: Array<{ language: string; percentage: number }>;
  languages: Record<string, number>;
  topRepos: Array<{
    id: number;
    name: string;
    html_url: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
  }>;
  organizations: Array<{ login: string; avatar_url: string }>;
  contributionsCalendar: Array<{ week: string; count: number }>;
  lastSyncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type IScore = {
  userId: string;
  totalScore: number;
  githubScore: number;
  linkedinScore: number;
  leetcodeScore: number;
  level: number;
  rankTitle: string;
  updatedAt: Date;
};

export type IBuilding = {
  userId: string;
  buildingType: BuildingType;
  district: TechDistrict;
  architecture: ArchitectureRecipe;
  updatedAt: Date;
};

export type IFollow = {
  userId: string;
  direction: "follower" | "following";
  targetLogin: string;
  targetGithubId?: number;
  targetAvatarUrl?: string | null;
  position: number;
  createdAt: Date;
};

export type ISnapshot = {
  login: string;
  data: any;
  fetchedAt: Date;
};

export type IAchievement = {
  id: string;
  name: string;
  description: string;
  category: string;
  metric: string;
  target: number;
  points: number;
  icon: string;
};

export type IUserAchievement = {
  userId: string;
  achievementId: string;
  progress: number;
  unlockedAt: Date | null;
};

export type CityProfile = {
  user_id: string;
  display_name: string | null;
  avatar_url?: string | null;
  github_login?: string | null;
  district: TechDistrict;
  level: number;
  total_score: number;
  rank_title: string;
  hue: number;
  is_me: boolean;
  is_neighbor?: "follower" | "following" | null;
  architecture?: Partial<ArchitectureRecipe> | null;
};

export type PlacedBuilding = CityProfile & {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  rotation: number;
};

export type CertificatePayload = {
  certificateId: string;
  issuer: string;
  issuedAt: string;
  developer: {
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
    district: TechDistrict;
    level: number;
    rankTitle: string;
    totalScore: number;
    githubScore: number;
    stars: number;
    repos: number;
    followers: number;
  };
};

export type CryptographicSignature = {
  algorithm: string;
  publicKeyPem: string;
  signatureBase64: string;
  fingerprint: string;
};
