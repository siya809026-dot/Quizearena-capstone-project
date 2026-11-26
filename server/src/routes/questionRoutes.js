import express from "express";

import {
  createQuestion,
  getQuestionsByQuiz,
  updateQuestion,
  deleteQuestion
} from "../controllers/questionController.js";

import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require HOST login
router.use(protect, allowRoles("HOST"));

// Create Question
router.post("/", createQuestion);

// Get Questions of a Quiz
router.get("/quiz/:quizId", getQuestionsByQuiz);

// Update Question
router.put("/:id", updateQuestion);

// Delete Question
router.delete("/:id", deleteQuestion);

export default router;