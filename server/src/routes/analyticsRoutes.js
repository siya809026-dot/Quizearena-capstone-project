import express from "express";

import { getSessionAnalytics } from "../controllers/analyticsController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Get analytics for a particular quiz session
router.get(
  "/session/:sessionId",
  protect,
  getSessionAnalytics
);

export default router;