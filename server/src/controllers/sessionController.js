
import Session from "../models/Session.js";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import generateJoinCode from "../utils/generateJoinCode.js";

// 1. Create Session
export const createSession = async (req, res, next) => {
  try {
    const { quizId } = req.body;

    if (!quizId) {
      return res.status(400).json({
        success: false,
        message: "Quiz ID is required"
      });
    }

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

    const questionCount = await Question.countDocuments({ quizId });

    if (questionCount === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least one question before starting a session"
      });
    }

    let joinCode;
    let existingSession;

    do {
      joinCode = generateJoinCode();
      existingSession = await Session.findOne({ joinCode });
    } while (existingSession);

    const session = await Session.create({
      quizId,
      hostId: req.user._id,
      joinCode
    });

    res.status(201).json({
      success: true,
      message: "Live session created successfully",
      session
    });

  } catch (error) {
    next(error);
  }
};

// 2. Join Session
export const joinSession = async (req, res, next) => {
  try {
    const { joinCode } = req.body;

    if (!joinCode) {
      return res.status(400).json({
        success: false,
        message: "Join code is required"
      });
    }

    const session = await Session.findOne({
      joinCode: joinCode.trim().toUpperCase()
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Invalid join code"
      });
    }

    if (session.status !== "WAITING") {
      return res.status(400).json({
        success: false,
        message: "This quiz session is not accepting players"
      });
    }

    if (session.hostId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Host cannot join as a player"
      });
    }

    const alreadyJoined = session.players.some(
      playerId => playerId.toString() === req.user._id.toString()
    );

    if (alreadyJoined) {
      return res.status(200).json({
        success: true,
        message: "You have already joined this session",
        sessionId: session._id,
        joinCode: session.joinCode
      });
    }

    session.players.push(req.user._id);
    await session.save();

    res.status(200).json({
      success: true,
      message: "Joined quiz session successfully",
      sessionId: session._id,
      joinCode: session.joinCode,
      playerName: req.user.name
    });

  } catch (error) {
    next(error);
  }
};

// 3. Get Session Details
export const getSessionDetails = async (req, res, next) => {
  try {
    const session = await Session.findOne({
      joinCode: req.params.joinCode.toUpperCase()
    })
      .populate("quizId", "title description timePerQuestion")
      .populate("players", "name");

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found"
      });
    }

    const isHost =
      session.hostId.toString() === req.user._id.toString();

    const isPlayer = session.players.some(
      player => player._id.toString() === req.user._id.toString()
    );

    if (!isHost && !isPlayer) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this session"
      });
    }

    res.status(200).json({
      success: true,
      message: "Session details fetched successfully",
      session: {
        id: session._id,
        joinCode: session.joinCode,
        status: session.status,
        currentQuestion: session.currentQuestion,
        quiz: session.quizId,
        players: session.players,
        playerCount: session.players.length
      }
    });

  } catch (error) {
    next(error);
  }
};

// 4. Start Session
export const startSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      hostId: req.user._id
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found"
      });
    }

    if (session.status !== "WAITING") {
      return res.status(400).json({
        success: false,
        message: "Session has already started or completed"
      });
    }

    const questions = await Question.find({
      quizId: session.quizId
    }).sort({ createdAt: 1 });

    if (questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No questions available"
      });
    }

    session.status = "LIVE";
    session.currentQuestion = 0;

    await session.save();

    res.status(200).json({
      success: true,
      message: "Quiz started successfully",
      session: {
        id: session._id,
        joinCode: session.joinCode,
        status: session.status,
        currentQuestion: session.currentQuestion
      }
    });

  } catch (error) {
    next(error);
  }
};
