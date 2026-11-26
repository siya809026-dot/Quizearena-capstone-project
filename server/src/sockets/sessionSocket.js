import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Session from "../models/Session.js";
import Quiz from "../models/Quiz.js";
import Question from "../models/Question.js";
import Result from "../models/Result.js";

const activeTimers = new Map();
const activeAnswers = new Map();

const sessionSocket = (io, socket) => {

  // ==========================================
  // 1. JOIN QUIZ ROOM
  // ==========================================

  socket.on("join-session", async (data, callback) => {
    try {
      const { joinCode } = data || {};
      const token = socket.handshake.auth.token;

      if (!token || !joinCode) {
        return callback?.({
          success: false,
          message: "Token and join code are required"
        });
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET
      );

      const user = await User.findById(decoded.id);

      if (!user) {
        return callback?.({
          success: false,
          message: "User not found"
        });
      }

      const session = await Session.findOne({
        joinCode: joinCode.trim().toUpperCase()
      });

      if (!session) {
        return callback?.({
          success: false,
          message: "Session not found"
        });
      }

      const isHost =
        session.hostId.toString() === user._id.toString();

      const isPlayer = session.players.some(
        playerId =>
          playerId.toString() === user._id.toString()
      );

      if (!isHost && !isPlayer) {
        return callback?.({
          success: false,
          message: "You are not a member of this session"
        });
      }

      const roomName = `session:${session._id}`;

      socket.join(roomName);

      socket.data.userId = user._id.toString();
      socket.data.sessionId = session._id.toString();
      socket.data.isHost = isHost;

      console.log(
        `${user.name} joined quiz room: ${roomName}`
      );

      callback?.({
        success: true,
        message: "Joined quiz room successfully",
        room: roomName,
        role: user.role
      });

    } catch (error) {
      console.error("Join session error:", error);

      callback?.({
        success: false,
        message: "Unable to join quiz room"
      });
    }
  });


  // ==========================================
  // 2. SUBMIT ANSWER
  // ==========================================

  socket.on("submit-answer", async (data, callback) => {
    try {
      const { questionId, selectedOption } = data || {};

      const sessionId = socket.data.sessionId;
      const userId = socket.data.userId;

      if (!sessionId || !userId || socket.data.isHost) {
        return callback?.({
          success: false,
          message: "Only joined students can submit answers"
        });
      }

      if (
        !questionId ||
        !Number.isInteger(selectedOption) ||
        selectedOption < 0 ||
        selectedOption > 3
      ) {
        return callback?.({
          success: false,
          message: "Invalid answer"
        });
      }

      if (!activeTimers.has(sessionId)) {
        return callback?.({
          success: false,
          message: "Question is not accepting answers"
        });
      }

      const session = await Session.findById(sessionId);

      if (!session || session.status !== "LIVE") {
        return callback?.({
          success: false,
          message: "Session is not live"
        });
      }

      const questions = await Question.find({
        quizId: session.quizId
      }).sort({ createdAt: 1 });

      const currentQuestion =
        questions[session.currentQuestion];

      if (
        !currentQuestion ||
        currentQuestion._id.toString() !== questionId
      ) {
        return callback?.({
          success: false,
          message: "Invalid question"
        });
      }

      const answers = activeAnswers.get(sessionId);

      if (!answers) {
        return callback?.({
          success: false,
          message: "Answer submission is closed"
        });
      }

      if (answers.has(userId)) {
        return callback?.({
          success: false,
          message: "You have already submitted your answer"
        });
      }

      const isCorrect =
        currentQuestion.correctAnswer === selectedOption;

      answers.set(userId, {
        selectedOption,
        isCorrect,
        marks: isCorrect ? currentQuestion.marks : 0
      });

      console.log(
        `Answer received from player: ${userId}`
      );

      callback?.({
        success: true,
        message: "Answer submitted successfully"
      });

    } catch (error) {
      console.error("Submit answer error:", error);

      callback?.({
        success: false,
        message: "Unable to submit answer"
      });
    }
  });


  // ==========================================
  // 3. START QUESTION
  // ==========================================

  socket.on("start-question", async (callback) => {
    try {

      // Only host can start questions
      if (!socket.data.isHost || !socket.data.sessionId) {
        return callback?.({
          success: false,
          message: "Only the host can start a question"
        });
      }

      const session = await Session.findById(
        socket.data.sessionId
      );

      if (!session || session.status !== "LIVE") {
        return callback?.({
          success: false,
          message: "Session is not live"
        });
      }

      const sessionId = session._id.toString();
      const roomName = `session:${sessionId}`;

      // Prevent multiple timers
      if (activeTimers.has(sessionId)) {
        return callback?.({
          success: false,
          message: "Question is already running"
        });
      }

      // Fetch questions
      const questions = await Question.find({
        quizId: session.quizId
      }).sort({ createdAt: 1 });

      const question = questions[session.currentQuestion];

      // ==========================================
      // 4. CHECK QUIZ COMPLETION
      // ==========================================

      if (!question) {
        session.status = "COMPLETED";
        session.questionEndsAt = null;

        await session.save();

        const finalResults = await Result.find({
          sessionId
        })
          .populate("playerId", "name")
          .sort({
            score: -1,
            correctAnswers: -1
          });

        io.to(roomName).emit("quiz-completed", {
          message: "Quiz completed!",
          sessionId,
          leaderboard: finalResults
        });

        console.log(
          `Quiz completed: ${sessionId}`
        );

        return callback?.({
          success: true,
          message: "Quiz completed successfully",
          sessionId
        });
      }

      // ==========================================
      // 5. GET QUIZ TIME
      // ==========================================

      const quiz = await Quiz.findById(session.quizId);

      if (!quiz) {
        return callback?.({
          success: false,
          message: "Quiz not found"
        });
      }

      const timeLimit = quiz.timePerQuestion;

      const endsAt = new Date(
        Date.now() + timeLimit * 1000
      );

      const totalQuestions = questions.length;

      const currentQuestionNumber =
        session.currentQuestion + 1;

      session.questionEndsAt = endsAt;

      await session.save();

      // ==========================================
      // 6. CREATE ANSWER COLLECTION
      // ==========================================

      activeAnswers.set(sessionId, new Map());

      // ==========================================
      // 7. BROADCAST QUESTION
      // ==========================================

      io.to(roomName).emit("question-started", {
        questionId: question._id.toString(),
        questionText: question.questionText,
        options: question.options,
        questionNumber: currentQuestionNumber,
        totalQuestions,
        timeLimit,
        endsAt
      });

      console.log(
        `Question ${currentQuestionNumber}/${totalQuestions} started`
      );

      callback?.({
        success: true,
        message: "Question broadcast successfully"
      });

      // ==========================================
      // 8. AUTOMATIC TIMER
      // ==========================================

      const timer = setTimeout(async () => {

        console.log(
          "QUESTION TIMER CALLBACK STARTED:",
          sessionId
        );

        try {

          const updatedSession = await Session.findById(
            sessionId
          );

          if (!updatedSession) {
            console.log("Session not found after timer");
            return;
          }

          if (updatedSession.status !== "LIVE") {
            console.log("Session is no longer live");
            return;
          }

          const answers =
            activeAnswers.get(sessionId) || new Map();

          // ==========================================
          // 9. SAVE RESULTS FOR EVERY PLAYER
          // ==========================================

          for (const playerId of updatedSession.players) {

            const answer = answers.get(
              playerId.toString()
            );

            const score = answer?.marks || 0;
            const correct = answer?.isCorrect ? 1 : 0;

            await Result.findOneAndUpdate(
              {
                sessionId,
                playerId
              },
              {
                $inc: {
                  score,
                  correctAnswers: correct,
                  totalQuestions: 1
                }
              },
              {
                upsert: true,
                returnDocument: "after",
                setDefaultsOnInsert: true
              }
            );
          }

          console.log("Player results saved");

          // ==========================================
          // 10. PREPARE LEADERBOARD
          // ==========================================

          const leaderboard = await Result.find({
            sessionId
          })
            .populate("playerId", "name")
            .sort({
              score: -1,
              correctAnswers: -1
            });

          // ==========================================
          // 11. MOVE TO NEXT QUESTION
          // ==========================================

          updatedSession.questionEndsAt = null;
          updatedSession.currentQuestion += 1;

          const quizCompleted =
            updatedSession.currentQuestion >= totalQuestions;

          if (quizCompleted) {
            updatedSession.status = "COMPLETED";
          }

          await updatedSession.save();

          // ==========================================
          // 12. NOTIFY PLAYERS
          // ==========================================

          io.to(roomName).emit("question-ended", {
            questionNumber: currentQuestionNumber,
            message: "Time is up!"
          });

          io.to(roomName).emit("leaderboard-updated", {
            leaderboard,
            questionNumber: currentQuestionNumber
          });

          activeAnswers.delete(sessionId);

          console.log(
            `Question ${currentQuestionNumber} completed`
          );

          // ==========================================
          // 13. AUTOMATIC QUIZ COMPLETION
          // ==========================================

          if (quizCompleted) {

            io.to(roomName).emit("quiz-completed", {
              message: "Quiz completed!",
              sessionId,
              leaderboard
            });

            console.log(
              `Quiz completed automatically: ${sessionId}`
            );
          }

        } catch (error) {

          console.error(
            "QUESTION TIMER ERROR:",
            error
          );

        } finally {

          activeTimers.delete(sessionId);

        }

      }, timeLimit * 1000);

      activeTimers.set(sessionId, timer);

    } catch (error) {

      console.error("Start question error:", error);

      callback?.({
        success: false,
        message: "Unable to start question"
      });
    }
  });

};

export default sessionSocket;