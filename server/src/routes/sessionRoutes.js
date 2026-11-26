import express from "express";

import {
  createSession,
  joinSession,
  getSessionDetails,
  startSession
} from "../controllers/sessionController.js";

import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// 1. Host creates session
router.post("/", protect, allowRoles("HOST"), createSession);

// 2. Player joins session
router.post("/join", protect, allowRoles("PLAYER"), joinSession);

// 3. Host or joined player gets session details
router.get("/:joinCode", protect, getSessionDetails);

// 4. Host starts session
router.patch("/:id/start", protect, allowRoles("HOST"), startSession);

export default router;