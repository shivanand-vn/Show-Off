import { Response } from "express";
import { db } from "../db/index.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

export class LeaderboardController {
  static async getLeaderboard(req: AuthRequest, res: Response): Promise<void> {
    const limit = parseInt(req.query.limit as string, 10) || 50;
    const leaderboard = await db.getLeaderboard(limit);

    const data = leaderboard.map((row) => ({
      user_id: row.userId,
      total_score: row.totalScore,
      github_score: row.githubScore,
      level: row.level,
      rank_title: row.rankTitle,
      display_name: row.profile?.displayName || row.profile?.username || "Anonymous",
      github_username: row.profile?.githubUsername || null,
      avatar_url: row.profile?.avatarUrl || null,
    }));

    res.json(data);
  }

  static async getNetwork(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const [follows, stats] = await Promise.all([
      db.getUserFollows(req.user.id),
      db.findGithubStatsByUserId(req.user.id),
    ]);

    const followers = follows
      .filter((f) => f.direction === "follower")
      .map((f) => ({
        target_login: f.targetLogin,
        direction: f.direction,
        target_avatar_url: f.targetAvatarUrl,
      }));

    const following = follows
      .filter((f) => f.direction === "following")
      .map((f) => ({
        target_login: f.targetLogin,
        direction: f.direction,
        target_avatar_url: f.targetAvatarUrl,
      }));

    res.json({
      followers,
      following,
      stats: stats
        ? {
            followers: stats.followers,
            following: stats.following,
            username: stats.username,
          }
        : null,
    });
  }

  static async getAchievements(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const [all, mine, gh, score] = await Promise.all([
      db.getAllAchievements(),
      db.getUserAchievements(req.user.id),
      db.findGithubStatsByUserId(req.user.id),
      db.findScoreByUserId(req.user.id),
    ]);

    const metrics: Record<string, number> = {
      "github.repos_count": gh?.reposCount ?? 0,
      "github.stars_total": gh?.starsTotal ?? 0,
      "github.languages_count": Object.keys(gh?.languages ?? {}).length,
      "github.contributions_last_year": gh?.contributionsLastYear ?? 0,
      "scores.total_score": score?.totalScore ?? 0,
    };

    const mineMap = new Map(mine.map((m) => [m.achievementId, m]));

    const list = all.map((a) => {
      const stored = mineMap.get(a.id);
      const value = metrics[a.metric] ?? stored?.progress ?? 0;
      const unlocked = !!stored?.unlockedAt || value >= a.target;
      return {
        ...a,
        value,
        unlocked,
        pct: Math.min(100, Math.round((value / Math.max(1, a.target)) * 100)),
      };
    });

    res.json(list.sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || b.pct - a.pct));
  }
}
