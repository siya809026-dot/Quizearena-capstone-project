import express from "express";
import { getSessionLeaderboard } from "../controllers/resultController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/session/:sessionId/leaderboard",
  protect,
  getSessionLeaderboard
);

export default router;