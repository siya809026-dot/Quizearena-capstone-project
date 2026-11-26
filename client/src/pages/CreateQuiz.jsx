import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function CreateQuiz() {
  const navigate = useNavigate();
  const { user, accessToken, logout } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timePerQuestion, setTimePerQuestion] = useState(30);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (title.trim().length < 3) {
      setError("Quiz title must contain at least 3 characters.");
      return;
    }

    const selectedTime = Number(timePerQuestion);

    if (selectedTime < 5 || selectedTime > 120) {
      setError("Time must be between 5 and 120 seconds.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/quizzes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          timePerQuestion: selectedTime,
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
        throw new Error(data.message || "Quiz creation failed.");
      }

      setMessage("Quiz created successfully!");

      setTimeout(() => {
        navigate("/my-quizzes");
      }, 1000);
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
            className="sidebar-link"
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
            Dashboard / Create Quiz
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
        <section className="create-quiz-heading">
          <div>
            <p className="welcome-label">QUIZ MANAGEMENT</p>
            <h1>Create New Quiz</h1>
            <p>
              Set up your quiz details before adding questions.
            </p>
          </div>
        </section>

        {/* FORM */}
        <section className="create-quiz-container">
          <div className="create-quiz-form-header">
            <h2>Quiz Details</h2>
            <p>Enter the basic information for your quiz.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="quiz-title">
                Quiz Title <span>*</span>
              </label>

              <input
                id="quiz-title"
                type="text"
                placeholder="e.g. JavaScript Practice"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                minLength={3}
                maxLength={100}
                required
              />

              <small>Give your quiz a clear and meaningful title.</small>
            </div>

            <div className="form-group">
              <label htmlFor="quiz-description">
                Description
              </label>

              <textarea
                id="quiz-description"
                placeholder="Write a short description about your quiz..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={300}
                rows={4}
              />

              <small>
                {description.length}/300 characters
              </small>
            </div>

            <div className="form-group time-form-group">
              <label htmlFor="quiz-time">
                Time per Question <span>*</span>
              </label>

              <div className="time-input-wrapper">
                <input
                  id="quiz-time"
                  type="number"
                  value={timePerQuestion}
                  onChange={(e) =>
                    setTimePerQuestion(e.target.value)
                  }
                  min={5}
                  max={120}
                  required
                />

                <span>Seconds</span>
              </div>

              <small>
                Choose between 5 and 120 seconds for each question.
              </small>
            </div>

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

            <div className="create-quiz-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate("/my-quizzes")}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Quiz"}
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

export default CreateQuiz;