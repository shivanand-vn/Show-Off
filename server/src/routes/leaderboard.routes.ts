import { Router } from "express";
import { LeaderboardController } from "../controllers/leaderboard.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/rankings", LeaderboardController.getLeaderboard);
router.get("/network", authMiddleware, LeaderboardController.getNetwork);
router.get("/achievements", authMiddleware, LeaderboardController.getAchievements);

export default router;
