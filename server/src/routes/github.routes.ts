import { Router } from "express";
import { GithubController } from "../controllers/github.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/sync", authMiddleware, GithubController.sync);
router.get("/snapshot/:login", GithubController.getPublicSnapshot);

export default router;
