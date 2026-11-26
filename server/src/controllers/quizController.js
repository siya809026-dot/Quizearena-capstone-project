import Quiz from "../models/Quiz.js";

// 1. Create Quiz
export const createQuiz = async (req, res, next) => {
  try {
    const { title, description, timePerQuestion } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Quiz title is required"
      });
    }

    const quiz = await Quiz.create({
      title,
      description,
      timePerQuestion,
      hostId: req.user._id
    });

    res.status(201).json({
      success: true,
      message: "Quiz created successfully",
      quiz
    });

  } catch (error) {
    next(error);
  }
};


// 2. Get All My Quizzes
export const getMyQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({
      hostId: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes
    });

  } catch (error) {
    next(error);
  }
};


// 3. Get Single Quiz
export const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      hostId: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    res.status(200).json({
      success: true,
      quiz
    });

  } catch (error) {
    next(error);
  }
};


// 4. Update Quiz
export const updateQuiz = async (req, res, next) => {
  try {
    const { title, description, timePerQuestion, status } = req.body;

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      hostId: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    if (title !== undefined) quiz.title = title;
    if (description !== undefined) quiz.description = description;
    if (timePerQuestion !== undefined) {
      quiz.timePerQuestion = timePerQuestion;
    }
    if (status !== undefined) quiz.status = status;

    await quiz.save();

    res.status(200).json({
      success: true,
      message: "Quiz updated successfully",
      quiz
    });

  } catch (error) {
    next(error);
  }
};


// 5. Delete Quiz
export const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOneAndDelete({
      _id: req.params.id,
      hostId: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Quiz deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};