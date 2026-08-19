import mongoose from "mongoose";
import { IDatabase } from "../IDatabase.js";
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
} from "../../types/index.js";
import {
  UserModel,
  ProfileModel,
  GithubStatsModel,
  ScoreModel,
  BuildingModel,
  FollowModel,
  SnapshotModel,
  AchievementModel,
  UserAchievementModel,
} from "./schemas.js";

import bcrypt from "bcryptjs";

const DEFAULT_ACHIEVEMENTS: IAchievement[] = [
  {
    id: "first_repo",
    name: "Groundbreaker",
    description: "Publish your first repository.",
    category: "Code",
    metric: "github.repos_count",
    target: 1,
    points: 100,
    icon: "code",
  },
  {
    id: "polyglot_coder",
    name: "Polyglot Architect",
    description: "Write in at least 5 different programming languages.",
    category: "Languages",
    metric: "github.languages_count",
    target: 5,
    points: 250,
    icon: "layers",
  },
  {
    id: "star_gazer",
    name: "Constellation",
    description: "Accumulate 100 stars across your repositories.",
    category: "Reputation",
    metric: "github.stars_total",
    target: 100,
    points: 500,
    icon: "star",
  },
  {
    id: "open_source_builder",
    name: "Open Source Hero",
    description: "Achieve over 500 public contributions in a year.",
    category: "Community",
    metric: "github.contributions_last_year",
    target: 500,
    points: 750,
    icon: "git-pull-request",
  },
  {
    id: "skyline_titan",
    name: "Metropolis Titan",
    description: "Surpass a total ShowOff Score of 9,000.",
    category: "City",
    metric: "scores.total_score",
    target: 9000,
    points: 1000,
    icon: "tower",
  },
];

export class MongoDatabase implements IDatabase {
  private uri: string;

  constructor(uri: string) {
    this.uri = uri;
  }

  async connect(): Promise<void> {
    if (mongoose.connection.readyState === 1) return;
    await mongoose.connect(this.uri);
    await this.seedAchievements();
    await this.seedDemoUser();
  }

  async disconnect(): Promise<void> {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }

  private async seedDemoUser(): Promise<void> {
    try {
      const email = "demo@gmail.com";
      const existing = await UserModel.findOne({ email });
      if (!existing) {
        const passwordHash = await bcrypt.hash("Demo@123", 10);
        const user = await UserModel.create({
          email,
          passwordHash,
          role: "user",
        });

        const userId = user._id.toString();

        await ProfileModel.create({
          userId,
          username: "demo",
          displayName: "Demo Builder",
          avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
          githubUsername: "octocat",
          bio: "Official ShowOff Metropolis demo builder.",
          location: "San Francisco, CA",
          onboardingCompleted: true,
          onboardingStep: 4,
        });

        await ScoreModel.create({
          userId,
          totalScore: 4850,
          githubScore: 4850,
          linkedinScore: 0,
          leetcodeScore: 0,
          level: 4,
          rankTitle: "Skyline Master",
        });

        await BuildingModel.create({
          userId,
          buildingType: "skyscraper",
          district: "frontend",
          architecture: {
            height: 180,
            footprint: 55,
            spires: 2,
            antennae: 1,
            glassRatio: 0.8,
            beacon: true,
            bannerHue: 210,
            landmarks: 3,
          },
        });

        console.log("Demo user (demo@gmail.com / Demo@123) seeded successfully.");
      }
    } catch (e) {
      console.warn("Failed to seed demo user:", e);
    }
  }

  private async seedAchievements(): Promise<void> {
    try {
      for (const ach of DEFAULT_ACHIEVEMENTS) {
        await AchievementModel.updateOne({ id: ach.id }, { $setOnInsert: ach }, { upsert: true });
      }
    } catch (e) {
      console.warn("Failed to seed achievements:", e);
    }
  }

  // --- Users ---
  async createUser(user: { email: string; passwordHash: string; role?: "admin" | "moderator" | "user" }): Promise<IUser> {
    const doc = await UserModel.create({
      email: user.email.toLowerCase(),
      passwordHash: user.passwordHash,
      role: user.role || "user",
    });
    return {
      id: doc._id.toString(),
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role as "admin" | "moderator" | "user",
      createdAt: (doc as any).createdAt,
      updatedAt: (doc as any).updatedAt,
    };
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    const doc = await UserModel.findOne({ email: email.toLowerCase() });
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role as "admin" | "moderator" | "user",
      createdAt: (doc as any).createdAt,
      updatedAt: (doc as any).updatedAt,
    };
  }

  async findUserById(id: string): Promise<IUser | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await UserModel.findById(id);
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role as "admin" | "moderator" | "user",
      createdAt: (doc as any).createdAt,
      updatedAt: (doc as any).updatedAt,
    };
  }

  // --- Profiles ---
  async createProfile(profile: Partial<IProfile> & { userId: string; username: string }): Promise<IProfile> {
    const doc = await ProfileModel.create({
      userId: profile.userId,
      username: profile.username.toLowerCase(),
      displayName: profile.displayName || profile.username,
      avatarUrl: profile.avatarUrl || null,
      bio: profile.bio || null,
      location: profile.location || null,
      githubUsername: profile.githubUsername || null,
      linkedinUrl: profile.linkedinUrl || null,
      leetcodeUsername: profile.leetcodeUsername || null,
      onboardingCompleted: profile.onboardingCompleted ?? false,
      onboardingStep: profile.onboardingStep ?? 0,
    });
    return doc.toObject();
  }

  async findProfileByUserId(userId: string): Promise<IProfile | null> {
    const doc = await ProfileModel.findOne({ userId });
    return doc ? doc.toObject() : null;
  }

  async findProfileByUsername(username: string): Promise<IProfile | null> {
    const doc = await ProfileModel.findOne({ username: username.toLowerCase() });
    return doc ? doc.toObject() : null;
  }

  async updateProfile(userId: string, patch: Partial<IProfile>): Promise<IProfile | null> {
    const doc = await ProfileModel.findOneAndUpdate({ userId }, { $set: patch }, { new: true });
    return doc ? doc.toObject() : null;
  }

  async getAllProfiles(): Promise<IProfile[]> {
    const docs = await ProfileModel.find({});
    return docs.map((d) => d.toObject());
  }

  // --- GitHub Stats ---
  async upsertGithubStats(stats: Partial<IGithubStats> & { userId: string; username: string }): Promise<IGithubStats> {
    const doc = await GithubStatsModel.findOneAndUpdate(
      { userId: stats.userId },
      { $set: stats },
      { upsert: true, new: true },
    );
    return doc.toObject();
  }

  async findGithubStatsByUserId(userId: string): Promise<IGithubStats | null> {
    const doc = await GithubStatsModel.findOne({ userId });
    return doc ? doc.toObject() : null;
  }

  async findGithubStatsByUsername(username: string): Promise<IGithubStats | null> {
    const doc = await GithubStatsModel.findOne({ username: username.toLowerCase() });
    return doc ? doc.toObject() : null;
  }

  // --- Scores ---
  async upsertScore(score: Partial<IScore> & { userId: string }): Promise<IScore> {
    const doc = await ScoreModel.findOneAndUpdate(
      { userId: score.userId },
      { $set: score },
      { upsert: true, new: true },
    );
    return doc.toObject();
  }

  async findScoreByUserId(userId: string): Promise<IScore | null> {
    const doc = await ScoreModel.findOne({ userId });
    return doc ? doc.toObject() : null;
  }

  async getLeaderboard(limit = 50): Promise<Array<IScore & { profile?: IProfile | null }>> {
    const scores = await ScoreModel.find({}).sort({ totalScore: -1 }).limit(limit);
    const userIds = scores.map((s) => s.userId);
    const profiles = await ProfileModel.find({ userId: { $in: userIds } });
    const profileMap = new Map(profiles.map((p) => [p.userId, p.toObject()]));

    return scores.map((s) => ({
      ...s.toObject(),
      profile: profileMap.get(s.userId) || null,
    }));
  }

  // --- Buildings ---
  async upsertBuilding(building: Partial<IBuilding> & { userId: string }): Promise<IBuilding> {
    const doc = await BuildingModel.findOneAndUpdate(
      { userId: building.userId },
      { $set: building },
      { upsert: true, new: true },
    );
    return doc.toObject();
  }

  async findBuildingByUserId(userId: string): Promise<IBuilding | null> {
    const doc = await BuildingModel.findOne({ userId });
    return doc ? doc.toObject() : null;
  }

  async getAllBuildings(): Promise<IBuilding[]> {
    const docs = await BuildingModel.find({});
    return docs.map((d) => d.toObject());
  }

  // --- Follows ---
  async replaceUserFollows(
    userId: string,
    follows: Array<{ direction: "follower" | "following"; targetLogin: string; targetAvatarUrl?: string | null; position: number }>,
  ): Promise<void> {
    await FollowModel.deleteMany({ userId });
    if (follows.length > 0) {
      await FollowModel.insertMany(follows.map((f) => ({ ...f, userId })));
    }
  }

  async getUserFollows(userId: string): Promise<IFollow[]> {
    const docs = await FollowModel.find({ userId }).sort({ position: 1 });
    return docs.map((d) => d.toObject());
  }

  // --- Snapshots ---
  async getSnapshot(login: string): Promise<ISnapshot | null> {
    const doc = await SnapshotModel.findOne({ login: login.toLowerCase() });
    return doc ? doc.toObject() : null;
  }

  async saveSnapshot(login: string, data: any): Promise<ISnapshot> {
    const doc = await SnapshotModel.findOneAndUpdate(
      { login: login.toLowerCase() },
      { $set: { data, fetchedAt: new Date() } },
      { upsert: true, new: true },
    );
    return doc.toObject();
  }

  // --- Achievements ---
  async getAllAchievements(): Promise<IAchievement[]> {
    const docs = await AchievementModel.find({});
    return docs.map((d) => ({
      id: d.id,
      name: d.name,
      description: d.description,
      category: d.category,
      metric: d.metric,
      target: d.target,
      points: d.points,
      icon: d.icon,
    }));
  }

  async getUserAchievements(userId: string): Promise<IUserAchievement[]> {
    const docs = await UserAchievementModel.find({ userId });
    return docs.map((d) => d.toObject());
  }

  async upsertUserAchievement(
    userId: string,
    achievementId: string,
    progress: number,
    unlockedAt: Date | null,
  ): Promise<void> {
    await UserAchievementModel.updateOne(
      { userId, achievementId },
      { $set: { progress, unlockedAt } },
      { upsert: true },
    );
  }
}
