import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    // Session in which the student participated
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: [true, "Session ID is required"]
    },

    // Student who attempted the quiz
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Player ID is required"]
    },

    // Total marks scored
    score: {
      type: Number,
      default: 0,
      min: [0, "Score cannot be negative"]
    },

    // Number of correctly answered questions
    correctAnswers: {
      type: Number,
      default: 0,
      min: [0, "Correct answers cannot be negative"]
    },

    // Total questions attempted
    totalQuestions: {
      type: Number,
      default: 0,
      min: [0, "Total questions cannot be negative"]
    },

    // Time taken by the student (in seconds)
    timeTaken: {
      type: Number,
      default: 0,
      min: [0, "Time cannot be negative"]
    }
  },
  {
    timestamps: true
  }
);

// One result per player in each session
resultSchema.index(
  { sessionId: 1, playerId: 1 },
  { unique: true }
);

const Result = mongoose.model("Result", resultSchema);

export default Result;