import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    // Quiz being conducted
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: [true, "Quiz ID is required"]
    },

    // Teacher hosting the session
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Host ID is required"]
    },

    // Unique code students use to join
    joinCode: {
      type: String,
      required: [true, "Join code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [6, "Join code must contain 6 characters"],
      maxlength: [6, "Join code must contain 6 characters"]
    },

    // Current question number
    currentQuestion: {
      type: Number,
      default: 0,
      min: 0
    },

    // Session status
    status: {
      type: String,
      enum: ["WAITING", "LIVE", "COMPLETED"],
      default: "WAITING"
    },

    // Students who joined the session
    players: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    // When the current question timer ends
    questionEndsAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Session = mongoose.model("Session", sessionSchema);

export default Session;