import Session from "../models/Session.js";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import Result from "../models/Result.js";

export const getSessionAnalytics = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    // Find session
    const session = await Session.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Quiz session not found"
      });
    }

    // Only session host can view analytics
    if (session.hostId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these analytics"
      });
    }

    // Find quiz
    const quiz = await Quiz.findById(session.quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    // Count total questions
    const totalQuestions = await Question.countDocuments({
      quizId: session.quizId
    });

    // Fetch player results
    const results = await Result.find({
      sessionId
    })
      .populate("playerId", "name email")
      .sort({
        score: -1,
        correctAnswers: -1
      });

    // Total participants
    const totalParticipants = session.players.length;

    // Calculate average score
    const totalScore = results.reduce(
      (sum, result) => sum + result.score,
      0
    );

    const averageScore =
      results.length > 0
        ? Number((totalScore / results.length).toFixed(2))
        : 0;

    // Calculate overall accuracy
    const totalCorrectAnswers = results.reduce(
      (sum, result) => sum + result.correctAnswers,
      0
    );

    const totalAttempts = results.reduce(
      (sum, result) => sum + result.totalQuestions,
      0
    );

    const overallAccuracy =
      totalAttempts > 0
        ? Number(
            ((totalCorrectAnswers / totalAttempts) * 100).toFixed(2)
          )
        : 0;

    // Top 5 players
    const topPlayers = results.slice(0, 5).map((result, index) => ({
      rank: index + 1,
      playerName: result.playerId?.name || "Unknown Player",
      score: result.score,
      correctAnswers: result.correctAnswers,
      totalQuestions: result.totalQuestions
    }));

    res.status(200).json({
      success: true,
      message: "Analytics fetched successfully",

      analytics: {
        quizTitle: quiz.title,
        sessionId: session._id,
        joinCode: session.joinCode,
        sessionStatus: session.status,

        totalParticipants,
        totalQuestions,
        totalResults: results.length,

        averageScore,
        overallAccuracy,
        totalCorrectAnswers,

        topPlayers
      }
    });

  } catch (error) {
    next(error);
  }
};