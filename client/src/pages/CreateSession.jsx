import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function CreateSession() {
  const { quizId } = useParams();
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCreateSession = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ quizId }),
      });

      const text = await response.text();
      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Session creation failed.");
      }

      if (!data.session?.joinCode) {
        throw new Error("Session created, but join code was not received.");
      }

      navigate(`/host-lobby/${data.session.joinCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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
              My Quizzes / Create Live Session
            </p>
          </div>

          <div className="header-profile">
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "H"}
            </div>

            <span>{user?.name || "Host"}</span>
          </div>
        </header>

        <section className="create-session-page">
          <button
            className="back-link"
            onClick={() => navigate("/my-quizzes")}
          >
            ← Back to My Quizzes
          </button>

          <div className="create-session-container">
            <div className="session-icon">▶</div>

            <h1>Create Live Quiz Session</h1>

            <p className="session-description">
              Your quiz is ready. Create a live session and invite
              students to participate using a unique join code.
            </p>

            <div className="session-information">
              <div className="session-info-row">
                <span>Session type</span>
                <strong>Live Quiz</strong>
              </div>

              <div className="session-info-row">
                <span>Joining method</span>
                <strong>Unique Join Code</strong>
              </div>

              <div className="session-info-row">
                <span>Session status</span>
                <span className="session-status-badge">
                  Ready to create
                </span>
              </div>
            </div>

            {error && (
              <div className="session-error">
                {error}
              </div>
            )}

            <button
              className="primary-button create-session-button"
              onClick={handleCreateSession}
              disabled={loading}
            >
              {loading ? "Creating Session..." : "Create Live Session"}
            </button>

            <p className="session-note">
              After creating the session, you will enter the host lobby
              where students can join.
            </p>
          </div>
        </section>

        <footer className="dashboard-footer">
          © 2026 QuizArena. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default CreateSession;