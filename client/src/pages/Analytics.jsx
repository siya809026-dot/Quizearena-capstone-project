import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function Analytics() {
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const fetchAnalytics = async (e) => {
    e.preventDefault();

    if (!sessionId.trim()) {
      setError("Please enter a Session ID.");
      return;
    }

    if (!accessToken) {
      setError("Your login session has expired. Please login again.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalytics(null);

    try {
      const response = await fetch(
        `${API_URL}/analytics/session/${encodeURIComponent(
          sessionId.trim()
        )}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      const text = await response.text();
      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(
          "Server returned HTML instead of JSON. Please check your backend API URL."
        );
      }

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            "Access token expired or invalid. Please login again."
          );
        }

        if (response.status === 403) {
          throw new Error(
            "Only the host of this quiz session can view analytics."
          );
        }

        throw new Error(
          data.message || "Unable to fetch analytics."
        );
      }

      if (!data.analytics) {
        throw new Error("Analytics data not found.");
      }

      setAnalytics(data.analytics);
    } catch (err) {
      console.error("Analytics Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const topPlayers = Array.isArray(analytics?.topPlayers)
    ? analytics.topPlayers
    : [];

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
            className="sidebar-link"
            onClick={() => navigate("/my-quizzes")}
          >
            <span>▤</span>
            My Quizzes
          </button>

          <button className="sidebar-link active">
            <span>▥</span>
            Analytics
          </button>
        </nav>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <span>↪</span>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <p className="header-breadcrumb">
            Dashboard / Analytics
          </p>

          <div className="header-profile">
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "H"}
            </div>

            <span>{user?.name || "Host"}</span>
          </div>
        </header>

        <section className="analytics-page">

          {/* Page Heading */}
          <div className="analytics-heading">
            <div>
              <h1>Quiz Analytics</h1>
              <p>
                Track quiz performance and student results.
              </p>
            </div>
          </div>

          {/* Search Session */}
          <div className="analytics-search-card">
            <div>
              <h2>Find Session Analytics</h2>
              <p>
                Enter the MongoDB Session ID to view performance data.
              </p>
            </div>

            <form
              className="analytics-search-form"
              onSubmit={fetchAnalytics}
            >
              <input
                type="text"
                placeholder="Enter MongoDB Session ID"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading ? "Loading..." : "View Analytics"}
              </button>
            </form>

            <p className="analytics-search-note">
              Note: Use the actual Session ID, not the six-character Join Code.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="analytics-error">
              {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="analytics-loading">
              Fetching quiz analytics...
            </div>
          )}

          {/* Analytics Results */}
          {analytics && (
            <div className="analytics-results">

              {/* Quiz Information */}
              <div className="analytics-quiz-card">
                <div>
                  <span className="analytics-section-label">
                    QUIZ REPORT
                  </span>

                  <h2>{analytics.quizTitle}</h2>

                  <p>
                    Join Code: <strong>{analytics.joinCode}</strong>
                  </p>
                </div>

                <span
                  className={`analytics-status ${String(
                    analytics.sessionStatus
                  ).toLowerCase()}`}
                >
                  {analytics.sessionStatus}
                </span>
              </div>

              {/* Performance Overview */}
              <div className="analytics-section-heading">
                <h2>Performance Overview</h2>
                <p>Summary of your quiz results.</p>
              </div>

              <div className="analytics-stats-grid">

                <div className="analytics-stat-card">
                  <span>Total Participants</span>
                  <strong>{analytics.totalParticipants ?? 0}</strong>
                </div>

                <div className="analytics-stat-card">
                  <span>Total Questions</span>
                  <strong>{analytics.totalQuestions ?? 0}</strong>
                </div>

                <div className="analytics-stat-card">
                  <span>Total Results</span>
                  <strong>{analytics.totalResults ?? 0}</strong>
                </div>

                <div className="analytics-stat-card">
                  <span>Average Score</span>
                  <strong>{analytics.averageScore ?? 0}</strong>
                </div>

                <div className="analytics-stat-card highlight-stat">
                  <span>Overall Accuracy</span>
                  <strong>{analytics.overallAccuracy ?? 0}%</strong>
                </div>

                <div className="analytics-stat-card">
                  <span>Correct Answers</span>
                  <strong>{analytics.totalCorrectAnswers ?? 0}</strong>
                </div>

              </div>

              {/* Top Players */}
              <div className="analytics-section-heading leaderboard-heading">
                <div>
                  <h2>Top 5 Students</h2>
                  <p>Students ranked by their quiz scores.</p>
                </div>
              </div>

              <div className="analytics-leaderboard-card">

                {topPlayers.length === 0 ? (
                  <div className="analytics-empty-state">
                    <h3>No student results available</h3>
                    <p>
                      Student performance will appear here after the quiz.
                    </p>
                  </div>
                ) : (
                  <div className="analytics-table-wrapper">
                    <table className="analytics-table">
                      <thead>
                        <tr>
                          <th>Rank</th>
                          <th>Student</th>
                          <th>Score</th>
                          <th>Correct Answers</th>
                          <th>Total Questions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {topPlayers.map((player) => (
                          <tr key={player.rank}>
                            <td>
                              <span className="analytics-rank">
                                #{player.rank}
                              </span>
                            </td>

                            <td className="analytics-player-name">
                              {player.playerName}
                            </td>

                            <td>{player.score}</td>

                            <td>{player.correctAnswers}</td>

                            <td>{player.totalQuestions}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              </div>
            </div>
          )}

          {!analytics && !loading && !error && (
            <div className="analytics-placeholder">
              <div className="analytics-placeholder-icon">▥</div>
              <h3>Your quiz reports will appear here</h3>
              <p>
                Enter a Session ID above to explore quiz performance.
              </p>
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

export default Analytics;