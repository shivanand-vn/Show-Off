import { Request, Response } from "express";
import { db } from "../db/index.js";
import { AuthRequest } from "../middleware/auth.middleware.js";
import { GithubService } from "../services/github.service.js";

export class GithubController {
  static async sync(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    let targetUsername = req.body?.username;
    if (!targetUsername) {
      const profile = await db.findProfileByUserId(req.user.id);
      targetUsername = profile?.githubUsername;
    }

    if (!targetUsername) {
      res.status(400).json({ error: "No GitHub username specified or connected to profile" });
      return;
    }

    try {
      const snapshot = await GithubService.getOrFetchSnapshot(targetUsername, true);

      // Save GitHub stats
      await db.upsertGithubStats({
        userId: req.user.id,
        username: snapshot.user.login,
        reposCount: snapshot.reposCount,
        starsTotal: snapshot.stars,
        forksTotal: snapshot.forks,
        followers: snapshot.user.followers,
        following: snapshot.user.following,
        contributionsLastYear: snapshot.activity.reduce((a: number, e: any) => a + e.count, 0),
        topLanguages: Object.entries(snapshot.languages).map(([language, bytes]: [string, any]) => ({
          language,
          percentage: bytes,
        })),
        languages: snapshot.languages,
        topRepos: snapshot.topRepos,
        organizations: snapshot.orgs,
        contributionsCalendar: snapshot.activity,
        lastSyncedAt: new Date(),
      });

      // Save score
      await db.upsertScore({
        userId: req.user.id,
        totalScore: snapshot.score,
        githubScore: snapshot.score,
        level: snapshot.rank.level,
        rankTitle: snapshot.rank.title,
      });

      // Save building
      await db.upsertBuilding({
        userId: req.user.id,
        buildingType: "skyscraper",
        district: snapshot.district,
        architecture: snapshot.architecture,
      });

      // Save Profile avatar & github username if not set
      await db.updateProfile(req.user.id, {
        githubUsername: snapshot.user.login,
        avatarUrl: snapshot.user.avatar_url,
        displayName: snapshot.user.name || snapshot.user.login,
        bio: snapshot.user.bio || undefined,
        location: snapshot.user.location || undefined,
      });

      // Save Follows (Neighbors)
      const followers = (snapshot.followersList || []).slice(0, 32).map((f: any, idx: number) => ({
        direction: "follower" as const,
        targetLogin: f.login,
        targetGithubId: f.id,
        targetAvatarUrl: f.avatar_url,
        position: idx,
      }));

      const following = (snapshot.followingList || []).slice(0, 40).map((f: any, idx: number) => ({
        direction: "following" as const,
        targetLogin: f.login,
        targetGithubId: f.id,
        targetAvatarUrl: f.avatar_url,
        position: idx,
      }));

      await db.replaceUserFollows(req.user.id, [...followers, ...following]);

      res.json({
        success: true,
        login: snapshot.user.login,
        score: snapshot.score,
        rank: snapshot.rank.title,
        level: snapshot.rank.level,
        district: snapshot.district,
        architecture: snapshot.architecture,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to sync GitHub profile" });
    }
  }

  static async getPublicSnapshot(req: Request, res: Response): Promise<void> {
    const login = Array.isArray(req.params.login) ? req.params.login[0] : req.params.login;
    if (!login) {
      res.status(400).json({ error: "Username required" });
      return;
    }

    try {
      const data = await GithubService.getOrFetchSnapshot(login);
      res.json(data);
    } catch (err: any) {
      res.status(err.message.includes("not found") ? 404 : 502).json({
        error: err.message || "Failed to fetch GitHub snapshot",
      });
    }
  }
}
