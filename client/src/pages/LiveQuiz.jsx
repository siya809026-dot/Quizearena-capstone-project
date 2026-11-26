import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { connectSocket } from "../sockets";

function LiveQuiz() {
  const { joinCode } = useParams();
  const { accessToken } = useAuth();
  const navigate = useNavigate();

  const [message, setMessage] = useState("Connecting to quiz...");
  const [error, setError] = useState("");
  const [question, setQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [questionEnded, setQuestionEnded] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!accessToken) return;

    const socket = connectSocket(accessToken);

    if (!socket) {
      setError("Unable to connect to quiz server.");
      return;
    }

    const handleQuestionStarted = (data) => {
      setQuestion(data);
      setTimeLeft(data.timeLimit);
      setQuestionEnded(false);
      setSelectedOption(null);
      setSubmitted(false);
      setSubmitting(false);
      setMessage("");
      setError("");
    };

    const handleQuestionEnded = (data) => {
      setQuestionEnded(true);
      setTimeLeft(0);
      setMessage(data.message || "Time is up!");
    };

    const handleQuizCompleted = (data) => {
      setMessage("Quiz completed! Opening leaderboard...");

      if (data?.sessionId) {
        navigate(`/leaderboard/${data.sessionId}`);
      } else {
        setError("Quiz completed, but session ID was not received.");
      }
    };

    const handleConnect = () => {
      socket.emit("join-session", { joinCode }, (response) => {
        if (response?.success) {
          setMessage(
            "Successfully joined! Waiting for host to start the quiz."
          );
          setError("");
        } else {
          setError(response?.message || "Unable to join quiz room.");
        }
      });
    };

    socket.on("question-started", handleQuestionStarted);
    socket.on("question-ended", handleQuestionEnded);
    socket.on("quiz-completed", handleQuizCompleted);
    socket.on("connect", handleConnect);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off("question-started", handleQuestionStarted);
      socket.off("question-ended", handleQuestionEnded);
      socket.off("quiz-completed", handleQuizCompleted);
      socket.off("connect", handleConnect);
    };
  }, [accessToken, joinCode, navigate]);

  // Countdown Timer
  useEffect(() => {
    if (!question || questionEnded) return;

    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil(
          (new Date(question.endsAt).getTime() - Date.now()) / 1000
        )
      );

      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 250);

    return () => clearInterval(timer);
  }, [question, questionEnded]);

  // Submit Answer
  const handleSubmitAnswer = () => {
    if (
      selectedOption === null ||
      submitted ||
      submitting ||
      questionEnded
    ) {
      return;
    }

    const socket = connectSocket(accessToken);

    if (!socket || !socket.connected) {
      setError("Not connected to quiz server. Please try again.");
      return;
    }

    setSubmitting(true);
    setError("");

    socket.emit(
      "submit-answer",
      {
        questionId: question.questionId,
        selectedOption,
      },
      (response) => {
        setSubmitting(false);

        if (response?.success) {
          setSubmitted(true);
          setMessage("Your answer has been submitted successfully!");
        } else {
          setError(response?.message || "Unable to submit answer.");
        }
      }
    );
  };

  const timerPercentage = question?.timeLimit
    ? Math.min(100, (timeLeft / question.timeLimit) * 100)
    : 0;

  const optionLabels = ["A", "B", "C", "D"];

  return (
    <div className="live-quiz-page">

      {/* Header */}
      <header className="live-quiz-header">
        <div className="live-quiz-brand">
          <span className="live-quiz-brand-icon">Q</span>
          <span>QuizArena</span>
        </div>

        <div className="live-quiz-code">
          Join Code: <strong>{joinCode}</strong>
        </div>
      </header>

      <main className="live-quiz-content">

        {/* Connection / Waiting Message */}
        {!question && (
          <div className="live-quiz-waiting">
            <div className="waiting-indicator"></div>

            <h2>Waiting for the Quiz</h2>

            <p>{message || "Your quiz will start shortly."}</p>

            {error && (
              <div className="live-quiz-error">
                {error}
              </div>
            )}

            <button
              className="live-quiz-back-button"
              onClick={() => navigate("/join")}
            >
              Back to Join
            </button>
          </div>
        )}

        {/* Active Question */}
        {question && (
          <>
            <div className="live-quiz-topbar">
              <div>
                <span className="live-quiz-label">LIVE QUIZ</span>

                <h1>Answer the Question</h1>
              </div>

              <div
                className={`live-quiz-timer ${
                  timeLeft <= 10 ? "timer-warning" : ""
                }`}
              >
                <span>TIME LEFT</span>
                <strong>{timeLeft}s</strong>
              </div>
            </div>

            {/* Timer Progress */}
            <div className="live-timer-track">
              <div
                className={`live-timer-progress ${
                  timeLeft <= 10 ? "timer-progress-warning" : ""
                }`}
                style={{
                  width: `${timerPercentage}%`,
                }}
              ></div>
            </div>

            {/* Question Card */}
            <section className="live-question-card">

              <div className="live-question-meta">
                <span>
                  Question {question.questionNumber} of{" "}
                  {question.totalQuestions}
                </span>

                <span>
                  {question.timeLimit} seconds
                </span>
              </div>

              <h2>{question.questionText}</h2>

              <p className="live-option-instruction">
                Select one correct answer.
              </p>

              {/* Options */}
              <div className="live-options-grid">
                {question.options.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`live-option ${
                      selectedOption === index ? "selected" : ""
                    }`}
                    onClick={() => setSelectedOption(index)}
                    disabled={
                      submitted ||
                      submitting ||
                      questionEnded ||
                      timeLeft <= 0
                    }
                  >
                    <span className="live-option-label">
                      {optionLabels[index]}
                    </span>

                    <span className="live-option-text">
                      {option}
                    </span>

                    {selectedOption === index && (
                      <span className="live-option-check">✓</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Feedback */}
              {error && (
                <div className="live-quiz-error">
                  {error}
                </div>
              )}

              {submitted && (
                <div className="live-quiz-success">
                  Your answer has been submitted successfully!
                </div>
              )}

              {questionEnded && (
                <div className="live-quiz-ended">
                  This question has ended. Waiting for the next update...
                </div>
              )}

              {/* Submit */}
              <div className="live-submit-section">
                <button
                  type="button"
                  className="live-submit-button"
                  onClick={handleSubmitAnswer}
                  disabled={
                    selectedOption === null ||
                    submitted ||
                    submitting ||
                    questionEnded ||
                    timeLeft <= 0
                  }
                >
                  {submitting
                    ? "Submitting..."
                    : submitted
                    ? "Answer Submitted"
                    : "Submit Answer"}
                </button>

                {!submitted && !questionEnded && (
                  <p>
                    Select an option before submitting your answer.
                  </p>
                )}
              </div>

            </section>

            <div className="live-quiz-bottom-message">
              {message && !submitted && <p>{message}</p>}
            </div>
          </>
        )}

      </main>

      <footer className="live-quiz-footer">
        © 2026 QuizArena. All rights reserved.
      </footer>

    </div>
  );
}

export default LiveQuiz;