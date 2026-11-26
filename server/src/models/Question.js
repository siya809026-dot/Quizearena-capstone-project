import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    // Quiz to which this question belongs
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: [true, "Quiz ID is required"]
    },

    // Actual question
    questionText: {
      type: String,
      required: [true, "Question is required"],
      trim: true,
      minlength: [3, "Question must contain at least 3 characters"],
      maxlength: [300, "Question cannot exceed 300 characters"]
    },

    // Four options for the question
    options: {
      type: [String],
      required: true,
      validate: {
        validator: function (options) {
          return (
            options.length === 4 &&
            options.every(option => option.trim().length > 0)
          );
        },
        message: "Each question must have exactly 4 non-empty options"
      }
    },

    // Correct option (0, 1, 2 or 3)
    correctAnswer: {
      type: Number,
      required: [true, "Correct answer is required"],
      min: [0, "Invalid correct answer"],
      max: [3, "Correct answer must be between 0 and 3"]
    },

    // Marks for answering correctly
    marks: {
      type: Number,
      default: 1,
      min: [1, "Marks must be at least 1"],
      max: [10, "Marks cannot exceed 10"]
    }
  },
  {
    timestamps: true
  }
);

const Question = mongoose.model("Question", questionSchema);

export default Question;