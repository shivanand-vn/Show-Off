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

export type User = {
  id: string;
  email: string;
  role: string;
};

export type Profile = {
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
};

export type Score = {
  userId: string;
  totalScore: number;
  githubScore: number;
  linkedinScore: number;
  leetcodeScore: number;
  level: number;
  rankTitle: string;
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

export type CertificateData = {
  payload: {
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
  signature: {
    algorithm: string;
    publicKeyPem: string;
    signatureBase64: string;
    fingerprint: string;
  };
  verificationUrl: string;
};
