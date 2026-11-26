import Result from "../models/Result.js";

export const getSessionLeaderboard = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const results = await Result.find({ sessionId })
      .populate("playerId", "name")
      .sort({ score: -1, correctAnswers: -1 });

    res.status(200).json({
      success: true,
      leaderboard: results.map((result, index) => ({
        rank: index + 1,
        playerName: result.playerId?.name || "Unknown Player",
        score: result.score,
        correctAnswers: result.correctAnswers,
        totalQuestions: result.totalQuestions
      }))
    });
  } catch (error) {
    next(error);
  }
};