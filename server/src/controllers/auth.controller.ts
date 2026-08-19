import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { db } from "../db/index.js";
import { config } from "../config/index.js";
import { AuthRequest } from "../middleware/auth.middleware.js";

const signupSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
  name: z.string().trim().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export class AuthController {
  static async signup(req: Request, res: Response): Promise<void> {
    const parse = signupSchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: parse.error.issues[0].message });
      return;
    }

    const { email, password, name } = parse.data;
    const existing = await db.findUserByEmail(email);
    if (existing) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.createUser({ email, passwordHash, role: "user" });

    const username = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_-]/g, "");
    await db.createProfile({
      userId: user.id,
      username,
      displayName: name || username,
    });

    await db.upsertScore({
      userId: user.id,
      totalScore: 0,
      githubScore: 0,
      level: 1,
      rankTitle: "Newcomer",
    });

    await db.upsertBuilding({
      userId: user.id,
      buildingType: "small_office",
      district: "general",
    });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });

    const profile = await db.findProfileByUserId(user.id);

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
      profile,
    });
  }

  static async login(req: Request, res: Response): Promise<void> {
    const parse = loginSchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: parse.error.issues[0].message });
      return;
    }

    const { email, password } = parse.data;
    const user = await db.findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });

    const profile = await db.findProfileByUserId(user.id);
    const score = await db.findScoreByUserId(user.id);

    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
      profile,
      score,
    });
  }

  static async me(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const profile = await db.findProfileByUserId(req.user.id);
    const score = await db.findScoreByUserId(req.user.id);
    const stats = await db.findGithubStatsByUserId(req.user.id);

    res.json({
      user: req.user,
      profile,
      score,
      stats,
    });
  }
}
