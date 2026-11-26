import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function AddQuestions() {
  const { quizId } = useParams();
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("0");
  const [marks, setMarks] = useState(1);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...options];
    updatedOptions[index] = value;
    setOptions(updatedOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (questionText.trim().length < 3) {
      setError("Question must contain at least 3 characters.");
      return;
    }

    if (options.some((option) => !option.trim())) {
      setError("Please fill in all four options.");
      return;
    }

    if (new Set(options.map((option) => option.trim().toLowerCase())).size !== 4) {
      setError("All four options must be different.");
      return;
    }

    if (Number(marks) < 1 || Number(marks) > 10) {
      setError("Marks must be between 1 and 10.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          quizId,
          questionText: questionText.trim(),
          options: options.map((option) => option.trim()),
          correctAnswer: Number(correctAnswer),
          marks: Number(marks),
        }),
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Question creation failed.");
      }

      setMessage("Question added successfully!");

      setQuestionText("");
      setOptions(["", "", "", ""]);
      setCorrectAnswer("0");
      setMarks(1);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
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
            My Quizzes / Add Questions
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
        <section className="add-question-heading">
          <div>
            <p className="welcome-label">QUIZ MANAGEMENT</p>
            <h1>Add Questions</h1>
            <p>
              Create questions and select the correct answer for your quiz.
            </p>
          </div>
        </section>

        {/* QUESTION FORM */}
        <section className="add-question-container">

          <div className="add-question-form-header">
            <h2>Question Details</h2>
            <p>
              Add one question with four answer options.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* QUESTION */}
            <div className="form-group">
              <label htmlFor="question-text">
                Question <span>*</span>
              </label>

              <textarea
                id="question-text"
                placeholder="Enter your question here..."
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                minLength={3}
                maxLength={300}
                rows={3}
                required
              />

              <small>
                {questionText.length}/300 characters
              </small>
            </div>

            {/* OPTIONS */}
            <div className="question-options-section">
              <div className="question-section-heading">
                <h3>Answer Options</h3>
                <p>Enter four possible answers.</p>
              </div>

              <div className="question-options-grid">
                {options.map((option, index) => (
                  <div className="form-group" key={index}>
                    <label htmlFor={`option-${index}`}>
                      Option {index + 1} <span>*</span>
                    </label>

                    <input
                      id={`option-${index}`}
                      type="text"
                      placeholder={`Enter option ${index + 1}`}
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      maxLength={200}
                      required
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* CORRECT ANSWER AND MARKS */}
            <div className="question-settings-grid">

              <div className="form-group">
                <label htmlFor="correct-answer">
                  Correct Answer <span>*</span>
                </label>

                <select
                  id="correct-answer"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                >
                  <option value="0">Option 1</option>
                  <option value="1">Option 2</option>
                  <option value="2">Option 3</option>
                  <option value="3">Option 4</option>
                </select>

                <small>
                  Select the correct option.
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="question-marks">
                  Marks <span>*</span>
                </label>

                <input
                  id="question-marks"
                  type="number"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  min="1"
                  max="10"
                  required
                />

                <small>
                  Assign between 1 and 10 marks.
                </small>
              </div>

            </div>

            {/* MESSAGES */}
            {message && (
              <div className="create-quiz-success">
                {message}
              </div>
            )}

            {error && (
              <div className="create-quiz-error">
                {error}
              </div>
            )}

            {/* ACTIONS */}
            <div className="create-quiz-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate("/my-quizzes")}
                disabled={loading}
              >
                Back to My Quizzes
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading ? "Adding..." : "Add Question"}
              </button>
            </div>

          </form>
        </section>

        <footer className="dashboard-footer">
          <span>QuizArena © 2026</span>
          <span>Learn. Play. Compete.</span>
        </footer>

      </main>
    </div>
  );
}

export default AddQuestions;