import { Response } from "express";
import { z } from "zod";
import { db } from "../db/index.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(50).optional(),
  bio: z.string().max(250).optional(),
  location: z.string().max(100).optional(),
  githubUsername: z.string().trim().min(1).max(40).optional(),
  linkedinUrl: z.string().trim().optional(),
  leetcodeUsername: z.string().trim().optional(),
  onboardingStep: z.number().int().min(0).max(4).optional(),
  onboardingCompleted: z.boolean().optional(),
});

export class UserController {
  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const parse = updateProfileSchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: parse.error.issues[0].message });
      return;
    }

    const updated = await db.updateProfile(req.user.id, parse.data);
    res.json({ profile: updated });
  }

  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;
    if (!username) {
      res.status(400).json({ error: "Username required" });
      return;
    }

    const profile = await db.findProfileByUsername(username);
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const score = await db.findScoreByUserId(profile.userId);
    const building = await db.findBuildingByUserId(profile.userId);

    res.json({ profile, score, building });
  }
}
