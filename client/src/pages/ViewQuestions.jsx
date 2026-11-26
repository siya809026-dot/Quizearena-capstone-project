import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function ViewQuestions() {
  const { quizId } = useParams();
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const fetchQuestions = async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/questions/quiz/${quizId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch questions.");
      }

      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [quizId, accessToken]);

  const handleDelete = async (questionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      setDeletingId(questionId);

      const response = await fetch(
        `${API_URL}/questions/${questionId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Question deletion failed.");
      }

      setQuestions((previousQuestions) =>
        previousQuestions.filter(
          (question) => question._id !== questionId
        )
      );

      setMessage("Question deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="host-dashboard">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">Q</div>
          <span>QuizArena</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-navigation">
          <button
            className="sidebar-link"
            onClick={() => navigate("/host")}
          >
            <span>▦</span>
            Dashboard
          </button>

          <button
            className="sidebar-link active"
            onClick={() => navigate("/my-quizzes")}
          >
            <span>▤</span>
            My Quizzes
          </button>

          <button
            className="sidebar-link"
            onClick={() => navigate("/analytics")}
          >
            <span>▥</span>
            Analytics
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button
            className="sidebar-link logout-link"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <p className="header-breadcrumb">
            My Quizzes / Quiz Questions
          </p>

          <div className="header-profile">
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "H"}
            </div>

            <div>
              <p className="profile-name">
                {user?.name || "Host"}
              </p>
              <p className="profile-role">Host Account</p>
            </div>
          </div>
        </header>

        {/* PAGE HEADING */}
        <section className="view-questions-heading">
          <div>
            <p className="welcome-label">QUIZ MANAGEMENT</p>
            <h1>Quiz Questions</h1>
            <p>
              View, edit and manage all questions in this quiz.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate(`/add-questions/${quizId}`)}
          >
            + Add Question
          </button>
        </section>

        {/* QUESTION SUMMARY */}
        <section className="questions-summary">
          <div>
            <span className="summary-number">
              {questions.length}
            </span>
            <span className="summary-label">
              Total Questions
            </span>
          </div>
        </section>

        {/* MESSAGES */}
        {message && (
          <div className="create-quiz-success question-feedback">
            {message}
          </div>
        )}

        {error && (
          <div className="create-quiz-error question-feedback">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="quiz-message">
            Loading questions...
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && questions.length === 0 && (
          <div className="questions-empty-state">
            <div className="empty-state-icon">▤</div>
            <h3>No questions added yet</h3>
            <p>
              Start building your quiz by adding your first question.
            </p>

            <button
              className="primary-button"
              onClick={() => navigate(`/add-questions/${quizId}`)}
            >
              Add First Question
            </button>
          </div>
        )}

        {/* QUESTIONS LIST */}
        {!loading && questions.length > 0 && (
          <section className="questions-list">

            <div className="questions-list-header">
              <h2>All Questions</h2>
              <span>{questions.length} questions</span>
            </div>

            {questions.map((question, index) => (
              <article
                className="question-item-card"
                key={question._id}
              >

                <div className="question-item-top">
                  <span className="question-number">
                    QUESTION {index + 1}
                  </span>

                  <span className="question-marks">
                    {question.marks} {question.marks === 1 ? "Mark" : "Marks"}
                  </span>
                </div>

                <h3 className="question-item-title">
                  {question.questionText}
                </h3>

                <div className="question-answer-options">
                  {question.options.map((option, optionIndex) => {
                    const isCorrect =
                      optionIndex === question.correctAnswer;

                    return (
                      <div
                        key={optionIndex}
                        className={`question-answer-option ${
                          isCorrect ? "correct-option" : ""
                        }`}
                      >
                        <span className="option-letter">
                          {String.fromCharCode(65 + optionIndex)}
                        </span>

                        <span className="option-text">
                          {option}
                        </span>

                        {isCorrect && (
                          <span className="correct-label">
                            ✓ Correct
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="question-item-actions">
                  <button
                    className="secondary-button"
                    onClick={() =>
                      navigate(
                        `/edit-question/${quizId}/${question._id}`
                      )
                    }
                  >
                    Edit
                  </button>

                  <button
                    className="delete-question-button"
                    onClick={() => handleDelete(question._id)}
                    disabled={deletingId === question._id}
                  >
                    {deletingId === question._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>

              </article>
            ))}
          </section>
        )}

        <footer className="dashboard-footer">
          <span>QuizArena © 2026</span>
          <span>Learn. Play. Compete.</span>
        </footer>

      </main>
    </div>
  );
}

export default ViewQuestions;