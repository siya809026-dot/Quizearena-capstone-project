import express from "express";

import {
  createQuiz,
  getMyQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz
} from "../controllers/quizController.js";

import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require HOST login
router.use(protect, allowRoles("HOST"));

// Create Quiz
router.post("/", createQuiz);

// Get All My Quizzes
router.get("/", getMyQuizzes);

// Get Single Quiz
router.get("/:id", getQuizById);

// Update Quiz
router.put("/:id", updateQuiz);

// Delete Quiz
router.delete("/:id", deleteQuiz);

export default router;