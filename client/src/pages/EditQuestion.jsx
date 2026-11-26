import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function EditQuestion() {
  const { quizId, questionId } = useParams();
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("0");
  const [marks, setMarks] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const goBack = () => {
    navigate(`/view-questions/${quizId}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        const response = await fetch(
          `${API_URL}/questions/quiz/${quizId}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const text = await response.text();
        let data = {};

        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          throw new Error("Server returned an invalid response.");
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch question.");
        }

        const question = data.questions?.find(
          (item) => item._id === questionId
        );

        if (!question) {
          throw new Error("Question not found.");
        }

        setQuestionText(question.questionText);
        setOptions(question.options);
        setCorrectAnswer(String(question.correctAnswer));
        setMarks(question.marks);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestion();
  }, [quizId, questionId, accessToken]);

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...options];
    updatedOptions[index] = value;
    setOptions(updatedOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const trimmedQuestion = questionText.trim();
    const trimmedOptions = options.map((option) => option.trim());

    if (trimmedQuestion.length < 3) {
      setError("Question must contain at least 3 characters.");
      return;
    }

    if (trimmedOptions.some((option) => !option)) {
      setError("Please fill in all four options.");
      return;
    }

    if (new Set(trimmedOptions.map((option) => option.toLowerCase())).size !== 4) {
      setError("All four options must be different.");
      return;
    }

    if (Number(marks) < 1 || Number(marks) > 10) {
      setError("Marks must be between 1 and 10.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/questions/${questionId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            questionText: trimmedQuestion,
            options: trimmedOptions,
            correctAnswer: Number(correctAnswer),
            marks: Number(marks),
          }),
        }
      );

      const text = await response.text();
      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Question update failed.");
      }

      setMessage("Question updated successfully!");

      setTimeout(() => {
        navigate(`/view-questions/${quizId}`);
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="host-dashboard">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">Q</span>
          <span>QuizArena</span>
        </div>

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

        <button className="sidebar-logout" onClick={handleLogout}>
          <span>↪</span>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="header-breadcrumb">
              My Quizzes / Questions / Edit
            </p>
          </div>

          <div className="header-profile">
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "H"}
            </div>

            <span>{user?.name || "Host"}</span>
          </div>
        </header>

        <section className="edit-question-page">
          <div className="edit-question-heading">
            <div>
              <button className="back-link" onClick={goBack}>
                ← Back to Questions
              </button>

              <h1>Edit Question</h1>

              <p>
                Update your question, answer options and correct answer.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="edit-question-state">
              Loading question...
            </div>
          ) : error && !questionText ? (
            <div className="edit-question-state error-state">
              {error}
              <button className="secondary-button" onClick={goBack}>
                Back to Questions
              </button>
            </div>
          ) : (
            <div className="edit-question-container">
              <div className="edit-question-form-header">
                <div>
                  <h2>Question Details</h2>
                  <p>Make changes to your existing question.</p>
                </div>

                <span className="question-type-label">
                  Multiple Choice
                </span>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="edit-form-group">
                  <label htmlFor="questionText">
                    Question <span>*</span>
                  </label>

                  <textarea
                    id="questionText"
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="Enter your question..."
                    minLength={3}
                    maxLength={300}
                    required
                  />

                  <small>
                    {questionText.length}/300 characters
                  </small>
                </div>

                <div className="edit-options-section">
                  <div className="edit-section-heading">
                    <h3>Answer Options</h3>
                    <p>Select the correct answer below.</p>
                  </div>

                  <div className="edit-options-grid">
                    {options.map((option, index) => (
                      <div className="edit-option-group" key={index}>
                        <label htmlFor={`option-${index}`}>
                          Option {index + 1}
                        </label>

                        <div
                          className={`edit-option-input ${
                            Number(correctAnswer) === index
                              ? "selected-correct"
                              : ""
                          }`}
                        >
                          <span className="edit-option-letter">
                            {String.fromCharCode(65 + index)}
                          </span>

                          <input
                            id={`option-${index}`}
                            type="text"
                            value={option}
                            onChange={(e) =>
                              handleOptionChange(index, e.target.value)
                            }
                            placeholder={`Enter option ${index + 1}`}
                            maxLength={150}
                            required
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="edit-settings-grid">
                  <div className="edit-form-group">
                    <label htmlFor="correctAnswer">
                      Correct Answer <span>*</span>
                    </label>

                    <select
                      id="correctAnswer"
                      value={correctAnswer}
                      onChange={(e) => setCorrectAnswer(e.target.value)}
                    >
                      <option value="0">Option A</option>
                      <option value="1">Option B</option>
                      <option value="2">Option C</option>
                      <option value="3">Option D</option>
                    </select>
                  </div>

                  <div className="edit-form-group">
                    <label htmlFor="marks">
                      Marks <span>*</span>
                    </label>

                    <input
                      id="marks"
                      type="number"
                      value={marks}
                      onChange={(e) => setMarks(e.target.value)}
                      min="1"
                      max="10"
                      required
                    />
                  </div>
                </div>

                {message && (
                  <div className="edit-feedback success">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="edit-feedback error">
                    {error}
                  </div>
                )}

                <div className="edit-question-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={goBack}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={saving}
                  >
                    {saving ? "Saving Changes..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          © 2026 QuizArena. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default EditQuestion;