import {
  IUser,
  IProfile,
  IGithubStats,
  IScore,
  IBuilding,
  IFollow,
  ISnapshot,
  IAchievement,
  IUserAchievement,
} from "../types/index.js";

export interface IDatabase {
  connect(): Promise<void>;
  disconnect(): Promise<void>;

  // User & Auth
  createUser(user: { email: string; passwordHash: string; role?: "admin" | "moderator" | "user" }): Promise<IUser>;
  findUserByEmail(email: string): Promise<IUser | null>;
  findUserById(id: string): Promise<IUser | null>;

  // Profile
  createProfile(profile: Partial<IProfile> & { userId: string; username: string }): Promise<IProfile>;
  findProfileByUserId(userId: string): Promise<IProfile | null>;
  findProfileByUsername(username: string): Promise<IProfile | null>;
  updateProfile(userId: string, patch: Partial<IProfile>): Promise<IProfile | null>;
  getAllProfiles(): Promise<IProfile[]>;

  // GitHub Stats
  upsertGithubStats(stats: Partial<IGithubStats> & { userId: string; username: string }): Promise<IGithubStats>;
  findGithubStatsByUserId(userId: string): Promise<IGithubStats | null>;
  findGithubStatsByUsername(username: string): Promise<IGithubStats | null>;

  // Scores
  upsertScore(score: Partial<IScore> & { userId: string }): Promise<IScore>;
  findScoreByUserId(userId: string): Promise<IScore | null>;
  getLeaderboard(limit?: number): Promise<Array<IScore & { profile?: IProfile | null }>>;

  // Buildings
  upsertBuilding(building: Partial<IBuilding> & { userId: string }): Promise<IBuilding>;
  findBuildingByUserId(userId: string): Promise<IBuilding | null>;
  getAllBuildings(): Promise<IBuilding[]>;

  // Follows / Neighbors
  replaceUserFollows(userId: string, follows: Array<{ direction: "follower" | "following"; targetLogin: string; targetAvatarUrl?: string | null; position: number }>): Promise<void>;
  getUserFollows(userId: string): Promise<IFollow[]>;

  // Snapshots
  getSnapshot(login: string): Promise<ISnapshot | null>;
  saveSnapshot(login: string, data: any): Promise<ISnapshot>;

  // Achievements
  getAllAchievements(): Promise<IAchievement[]>;
  getUserAchievements(userId: string): Promise<IUserAchievement[]>;
  upsertUserAchievement(userId: string, achievementId: string, progress: number, unlockedAt: Date | null): Promise<void>;
}
