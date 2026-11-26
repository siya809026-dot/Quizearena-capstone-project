import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function Leaderboard() {
  const { sessionId } = useParams();
  const { accessToken, user } = useAuth();
  const navigate = useNavigate();

  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch(
          `${API_URL}/results/session/${sessionId}/leaderboard`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const responseText = await response.text();
        let data = {};

        try {
          data = responseText ? JSON.parse(responseText) : {};
        } catch {
          throw new Error("Server returned an invalid response.");
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load leaderboard."
          );
        }

        setLeaderboard(data.leaderboard || []);
      } catch (err) {
        console.error("Leaderboard Error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (sessionId && accessToken) {
      fetchLeaderboard();
    } else {
      setError("Session ID or login token is missing.");
      setLoading(false);
    }
  }, [sessionId, accessToken]);

  const topPlayer = leaderboard[0];

  const handleNavigation = () => {
    if (user?.role === "HOST") {
      navigate("/host");
    } else {
      navigate("/join");
    }
  };

  return (
    <div className="leaderboard-page">

      {/* Header */}
      <header className="leaderboard-header">
        <div className="leaderboard-brand">
          <span className="leaderboard-brand-icon">Q</span>
          <span>QuizArena</span>
        </div>

        <span className="leaderboard-live-label">
          QUIZ RESULTS
        </span>
      </header>

      <main className="leaderboard-content">

        {/* Heading */}
        <div className="leaderboard-heading">
          <span className="leaderboard-eyebrow">
            FINAL RESULTS
          </span>

          <h1>Leaderboard</h1>

          <p>
            See how everyone performed in this quiz.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="leaderboard-state">
            Loading leaderboard...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="leaderboard-state leaderboard-error">
            {error}
          </div>
        )}

        {/* Results */}
        {!loading && !error && (
          <>
            {leaderboard.length === 0 ? (
              <div className="leaderboard-state">
                <h2>No results available yet.</h2>
                <p>Student scores will appear here.</p>
              </div>
            ) : (
              <>
                {/* Winner Card */}
                <section className="leaderboard-winner">
                  <div className="winner-badge">
                    ★
                  </div>

                  <span className="winner-label">
                    TOP SCORER
                  </span>

                  <div className="winner-avatar">
                    {topPlayer?.playerName?.charAt(0)?.toUpperCase() || "S"}
                  </div>

                  <h2>{topPlayer?.playerName}</h2>

                  <p>Congratulations on securing Rank #1!</p>

                  <div className="winner-score">
                    <strong>{topPlayer?.score ?? 0}</strong>
                    <span>Points</span>
                  </div>
                </section>

                {/* Summary */}
                <div className="leaderboard-summary">
                  <div>
                    <strong>{leaderboard.length}</strong>
                    <span>Participants</span>
                  </div>

                  <div>
                    <strong>
                      {leaderboard.reduce(
                        (total, player) =>
                          total + (player.correctAnswers || 0),
                        0
                      )}
                    </strong>
                    <span>Correct Answers</span>
                  </div>
                </div>

                {/* Ranking Table */}
                <section className="leaderboard-table-section">

                  <div className="leaderboard-table-heading">
                    <div>
                      <h2>Student Rankings</h2>
                      <p>Final performance of all participants.</p>
                    </div>
                  </div>

                  <div className="leaderboard-table-wrapper">
                    <table className="leaderboard-table">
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
                        {leaderboard.map((player) => (
                          <tr
                            key={player.rank}
                            className={
                              player.rank === 1
                                ? "leaderboard-first-row"
                                : ""
                            }
                          >
                            <td>
                              <span className="leaderboard-rank">
                                #{player.rank}
                              </span>
                            </td>

                            <td className="leaderboard-player-name">
                              {player.playerName}
                            </td>

                            <td>
                              <strong>{player.score}</strong>
                            </td>

                            <td>{player.correctAnswers}</td>

                            <td>{player.totalQuestions}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </section>
              </>
            )}
          </>
        )}

        {/* Navigation */}
        <div className="leaderboard-navigation">
          <button
            className="leaderboard-home-button"
            onClick={handleNavigation}
          >
            {user?.role === "HOST"
              ? "Back to Dashboard"
              : "Join Another Quiz"}
          </button>
        </div>

      </main>

      <footer className="leaderboard-footer">
        © 2026 QuizArena. All rights reserved.
      </footer>

    </div>
  );
}

export default Leaderboard;