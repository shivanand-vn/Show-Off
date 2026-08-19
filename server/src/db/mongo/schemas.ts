import mongoose, { Schema, Document } from "mongoose";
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

// User Schema
export interface UserDoc extends Document, Omit<IUser, "id"> {
  _id: mongoose.Types.ObjectId;
}
export const UserSchema = new Schema<UserDoc>(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "moderator", "user"], default: "user" },
  },
  { timestamps: true },
);
export const UserModel = mongoose.model<UserDoc>("User", UserSchema);

// Profile Schema
export interface ProfileDoc extends Document, IProfile {
  _id: mongoose.Types.ObjectId;
}
export const ProfileSchema = new Schema<ProfileDoc>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true, unique: true, index: true },
    displayName: { type: String, default: null },
    avatarUrl: { type: String, default: null },
    bio: { type: String, default: null },
    location: { type: String, default: null },
    githubUsername: { type: String, default: null, index: true },
    linkedinUrl: { type: String, default: null },
    leetcodeUsername: { type: String, default: null },
    onboardingCompleted: { type: Boolean, default: false },
    onboardingStep: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const ProfileModel = mongoose.model<ProfileDoc>("Profile", ProfileSchema);

// GitHub Stats Schema
export interface GithubStatsDoc extends Document, IGithubStats {
  _id: mongoose.Types.ObjectId;
}
export const GithubStatsSchema = new Schema<GithubStatsDoc>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true, index: true },
    reposCount: { type: Number, default: 0 },
    starsTotal: { type: Number, default: 0 },
    forksTotal: { type: Number, default: 0 },
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    contributionsLastYear: { type: Number, default: 0 },
    topLanguages: [Schema.Types.Mixed],
    languages: { type: Schema.Types.Mixed, default: {} },
    topRepos: [Schema.Types.Mixed],
    organizations: [Schema.Types.Mixed],
    contributionsCalendar: [Schema.Types.Mixed],
    lastSyncedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
export const GithubStatsModel = mongoose.model<GithubStatsDoc>("GithubStats", GithubStatsSchema);

// Score Schema
export interface ScoreDoc extends Document, IScore {
  _id: mongoose.Types.ObjectId;
}
export const ScoreSchema = new Schema<ScoreDoc>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    totalScore: { type: Number, default: 0, index: -1 },
    githubScore: { type: Number, default: 0 },
    linkedinScore: { type: Number, default: 0 },
    leetcodeScore: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    rankTitle: { type: String, default: "Newcomer" },
  },
  { timestamps: true },
);
export const ScoreModel = mongoose.model<ScoreDoc>("Score", ScoreSchema);

// Building Schema
export interface BuildingDoc extends Document, IBuilding {
  _id: mongoose.Types.ObjectId;
}
export const BuildingSchema = new Schema<BuildingDoc>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    buildingType: {
      type: String,
      enum: ["small_office", "tech_hub", "corporate_tower", "skyscraper", "mega_tower", "landmark"],
      default: "small_office",
    },
    district: {
      type: String,
      enum: ["frontend", "backend", "ai", "devops", "mobile", "security", "opensource", "data", "systems", "general"],
      default: "general",
    },
    architecture: {
      height: { type: Number, default: 24 },
      footprint: { type: Number, default: 36 },
      spires: { type: Number, default: 0 },
      antennae: { type: Number, default: 0 },
      glassRatio: { type: Number, default: 0.2 },
      beacon: { type: Boolean, default: false },
      bannerHue: { type: Number, default: 275 },
      landmarks: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);
export const BuildingModel = mongoose.model<BuildingDoc>("Building", BuildingSchema);

// Follow Schema
export interface FollowDoc extends Document, IFollow {
  _id: mongoose.Types.ObjectId;
}
export const FollowSchema = new Schema<FollowDoc>(
  {
    userId: { type: String, required: true, index: true },
    direction: { type: String, enum: ["follower", "following"], required: true },
    targetLogin: { type: String, required: true },
    targetGithubId: { type: Number },
    targetAvatarUrl: { type: String, default: null },
    position: { type: Number, default: 0 },
  },
  { timestamps: true },
);
FollowSchema.index({ userId: 1, direction: 1, targetLogin: 1 }, { unique: true });
export const FollowModel = mongoose.model<FollowDoc>("Follow", FollowSchema);

// Snapshot Schema
export interface SnapshotDoc extends Document, ISnapshot {
  _id: mongoose.Types.ObjectId;
}
export const SnapshotSchema = new Schema<SnapshotDoc>(
  {
    login: { type: String, required: true, unique: true, index: true },
    data: { type: Schema.Types.Mixed, required: true },
    fetchedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
);
export const SnapshotModel = mongoose.model<SnapshotDoc>("Snapshot", SnapshotSchema);

// Achievement Schema
export interface AchievementDoc extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  name: string;
  description: string;
  category: string;
  metric: string;
  target: number;
  points: number;
  icon: string;
}
export const AchievementSchema = new Schema<AchievementDoc>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  metric: { type: String, required: true },
  target: { type: Number, required: true },
  points: { type: Number, required: true },
  icon: { type: String, default: "award" },
});
export const AchievementModel = mongoose.model<AchievementDoc>("Achievement", AchievementSchema);

// User Achievement Schema
export interface UserAchievementDoc extends Document, IUserAchievement {
  _id: mongoose.Types.ObjectId;
}
export const UserAchievementSchema = new Schema<UserAchievementDoc>(
  {
    userId: { type: String, required: true, index: true },
    achievementId: { type: String, required: true, index: true },
    progress: { type: Number, default: 0 },
    unlockedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
UserAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });
export const UserAchievementModel = mongoose.model<UserAchievementDoc>("UserAchievement", UserAchievementSchema);
