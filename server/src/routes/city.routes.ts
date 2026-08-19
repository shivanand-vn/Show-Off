import { Router } from "express";
import { CityController } from "../controllers/city.controller.js";
import { optionalAuthMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/data", optionalAuthMiddleware, CityController.getCityData);

export default router;
