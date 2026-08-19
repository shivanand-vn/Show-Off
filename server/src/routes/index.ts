import { Router } from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import githubRoutes from "./github.routes.js";
import cityRoutes from "./city.routes.js";
import leaderboardRoutes from "./leaderboard.routes.js";
import exportRoutes from "./export.routes.js";

const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/users", userRoutes);
apiRouter.use("/github", githubRoutes);
apiRouter.use("/city", cityRoutes);
apiRouter.use("/leaderboard", leaderboardRoutes);
apiRouter.use("/export", exportRoutes);

// Health check endpoint
apiRouter.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "ShowOff Backend API",
    timestamp: new Date().toISOString(),
  });
});

export default apiRouter;
