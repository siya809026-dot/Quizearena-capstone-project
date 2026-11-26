import express from "express";

import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Authentication Routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);

// Protected Route
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "User authenticated successfully",
    user: req.user
  });
});

// HOST Only Route
router.get("/host-check", protect, allowRoles("HOST"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome HOST!"
  });
});

export default router;