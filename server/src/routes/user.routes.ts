import { Router } from "express";
import { UserController } from "../controllers/user.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.patch("/profile", authMiddleware, UserController.updateProfile);
router.get("/profile/:username", UserController.getProfile);

export default router;
