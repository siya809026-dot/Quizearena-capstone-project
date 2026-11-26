import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
  {
    // Quiz title
    title: {
      type: String,
      required: [true, "Quiz title is required"],
      trim: true,
      minlength: [3, "Title must contain at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"]
    },

    // Quiz description
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"],
      default: ""
    },

    // Teacher who created the quiz
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Quiz host is required"]
    },

    // Time given to answer each question (in seconds)
    timePerQuestion: {
      type: Number,
      required: true,
      min: [5, "Time must be at least 5 seconds"],
      max: [120, "Time cannot exceed 120 seconds"],
      default: 30
    },

    // Quiz status
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED"],
      default: "DRAFT"
    }
  },
  {
    timestamps: true
  }
);

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;