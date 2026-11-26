import Question from "../models/Question.js";
import Quiz from "../models/Quiz.js";

// 1. Create Question
export const createQuestion = async (req, res, next) => {
  try {
    const { quizId, questionText, options, correctAnswer, marks } = req.body;

    if (!quizId || !questionText || !options || correctAnswer === undefined) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided"
      });
    }

    // Check whether quiz belongs to the logged-in host
    const quiz = await Quiz.findOne({
      _id: quizId,
      hostId: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    const question = await Question.create({
      quizId,
      questionText,
      options,
      correctAnswer,
      marks
    });

    res.status(201).json({
      success: true,
      message: "Question created successfully",
      question
    });

  } catch (error) {
    next(error);
  }
};

// 2. Get Questions by Quiz
export const getQuestionsByQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.quizId,
      hostId: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    const questions = await Question.find({
      quizId: req.params.quizId
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: questions.length,
      questions
    });

  } catch (error) {
    next(error);
  }
};

// 3. Update Question
export const updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found"
      });
    }

    const quiz = await Quiz.findOne({
      _id: question.quizId,
      hostId: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    const { questionText, options, correctAnswer, marks } = req.body;

    if (questionText !== undefined) question.questionText = questionText;
    if (options !== undefined) question.options = options;
    if (correctAnswer !== undefined) question.correctAnswer = correctAnswer;
    if (marks !== undefined) question.marks = marks;

    await question.save();

    res.status(200).json({
      success: true,
      message: "Question updated successfully",
      question
    });

  } catch (error) {
    next(error);
  }
};

// 4. Delete Question
export const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found"
      });
    }

    const quiz = await Quiz.findOne({
      _id: question.quizId,
      hostId: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    await question.deleteOne();

    res.status(200).json({
      success: true,
      message: "Question deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};