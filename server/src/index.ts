import express from "express";
import cors from "cors";
import morgan from "morgan";
import { config } from "./config/index.js";
import { db } from "./db/index.js";
import apiRouter from "./routes/index.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

// Middleware
app.use(cors({ origin: [config.clientUrl, "http://localhost:5173", "http://localhost:3000"], credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

// API Router
app.use("/api", apiRouter);

// Global Error Handler
app.use(errorHandler);

// Connect DB & Start Server
async function bootstrap() {
  try {
    await db.connect();
    console.log("Connected to Database successfully (MongoDB / Mongoose).");

    app.listen(config.port, () => {
      console.log(`ShowOff Server is running on port ${config.port}`);
      console.log(`API Health: http://localhost:${config.port}/api/health`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

bootstrap();
