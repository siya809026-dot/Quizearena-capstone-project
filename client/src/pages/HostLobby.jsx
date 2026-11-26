import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { connectSocket } from "../sockets";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function HostLobby() {
  const { joinCode } = useParams();
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [socketReady, setSocketReady] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Fetch session details
  const fetchSession = async () => {
    try {
      const response = await fetch(
        `${API_URL}/sessions/${joinCode}`,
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
        throw new Error(data.message || "Unable to fetch session.");
      }

      setSession(data.session);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Automatically refresh student list
  useEffect(() => {
    if (!accessToken) return;

    fetchSession();

    const interval = setInterval(fetchSession, 3000);

    return () => clearInterval(interval);
  }, [joinCode, accessToken]);

  // Socket connection
  useEffect(() => {
    if (!accessToken) return;

    const socket = connectSocket(accessToken);

    if (!socket) return;

    const joinRoom = () => {
      socket.emit("join-session", { joinCode }, (response) => {
        if (response?.success) {
          setSocketReady(true);
          setError("");
        } else {
          setSocketReady(false);
          setError(
            response?.message || "Unable to join quiz room."
          );
        }
      });
    };

    const handleDisconnect = () => {
      setSocketReady(false);
    };

    const handleConnectError = () => {
      setSocketReady(false);
    };

    if (socket.connected) {
      joinRoom();
    }

    socket.on("connect", joinRoom);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("connect", joinRoom);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
    };
  }, [accessToken, joinCode]);

  // Copy join code
  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(session.joinCode);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy join code. Please copy it manually.");
    }
  };

  // Start quiz
  const handleStartQuiz = async () => {
    if (!session || !socketReady) return;

    setError("");
    setMessage("");
    setStarting(true);

    try {
      const response = await fetch(
        `${API_URL}/sessions/${session.id}/start`,
        {
          method: "PATCH",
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
        throw new Error(data.message || "Unable to start quiz.");
      }

      const socket = connectSocket(accessToken);

      if (!socket?.connected) {
        throw new Error(
          "Socket disconnected. Please refresh the page."
        );
      }

      await new Promise((resolve, reject) => {
        socket.emit("start-question", (socketResponse) => {
          if (!socketResponse?.success) {
            reject(
              new Error(
                socketResponse?.message || "Unable to start question."
              )
            );
            return;
          }

          resolve();
        });
      });

      setMessage("Quiz started! First question has been broadcast.");
      await fetchSession();

    } catch (err) {
      setError(err.message);
      await fetchSession();
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="host-dashboard">
        <main className="dashboard-main">
          <div className="lobby-loading">
            Loading Live Lobby...
          </div>
        </main>
      </div>
    );
  }

  const players = Array.isArray(session?.players)
    ? session.players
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
            My Quizzes / Live Lobby
          </p>

          <div className="header-profile">
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "H"}
            </div>

            <span>{user?.name || "Host"}</span>
          </div>
        </header>

        <section className="host-lobby-page">

          <div className="host-lobby-heading">
            <div>
              <h1>Host Live Lobby</h1>
              <p>
                Manage your participants and start your live quiz.
              </p>
            </div>

            <span
              className={`lobby-status ${
                session?.status?.toLowerCase()
              }`}
            >
              {session?.status || "UNKNOWN"}
            </span>
          </div>

          {!session ? (
            <div className="lobby-error-state">
              Session details could not be loaded.
              <button
                className="secondary-button"
                onClick={() => navigate("/my-quizzes")}
              >
                Back to My Quizzes
              </button>
            </div>
          ) : (
            <>
              {/* Join Code */}
              <div className="lobby-code-card">
                <div>
                  <span className="lobby-label">
                    STUDENTS JOIN WITH THIS CODE
                  </span>

                  <h2>{session.joinCode}</h2>

                  <p>
                    Share this code with your students to let them join.
                  </p>
                </div>

                <button
                  className="secondary-button copy-code-button"
                  onClick={handleCopyCode}
                >
                  {copied ? "Copied!" : "Copy Code"}
                </button>
              </div>

              {/* Quiz Information */}
              <div className="lobby-quiz-info">
                <div>
                  <span>Quiz</span>
                  <strong>
                    {session.quiz?.title || "QuizArena Quiz"}
                  </strong>
                </div>

                <div>
                  <span>Participants</span>
                  <strong>
                    {session.playerCount ?? players.length}
                  </strong>
                </div>

                <div>
                  <span>Connection</span>
                  <strong
                    className={
                      socketReady ? "connection-online" : "connection-offline"
                    }
                  >
                    {socketReady ? "Connected" : "Connecting..."}
                  </strong>
                </div>
              </div>

              {/* Students */}
              <div className="lobby-students-card">
                <div className="lobby-students-header">
                  <div>
                    <h2>Joined Students</h2>
                    <p>
                      Students appear here when they join your quiz.
                    </p>
                  </div>

                  <span className="student-count">
                    {session.playerCount ?? players.length} Joined
                  </span>
                </div>

                {players.length === 0 ? (
                  <div className="lobby-empty-state">
                    <div className="empty-student-icon">♙</div>

                    <h3>Waiting for students</h3>

                    <p>
                      Share the join code with your students.
                      Their names will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="lobby-student-list">
                    {players.map((player, index) => (
                      <div
                        className="lobby-student-item"
                        key={player._id}
                      >
                        <div className="student-avatar">
                          {player.name?.charAt(0)?.toUpperCase() || "S"}
                        </div>

                        <div className="student-details">
                          <strong>{player.name}</strong>
                          <span>Participant {index + 1}</span>
                        </div>

                        <span className="student-joined">
                          Joined
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Start Quiz */}
              <div className="lobby-action-section">
                {session.status === "WAITING" && (
                  <>
                    <div>
                      <h3>Ready to begin?</h3>
                      <p>
                        Start the quiz when your students are ready.
                      </p>
                    </div>

                    <button
                      className="primary-button start-quiz-button"
                      onClick={handleStartQuiz}
                      disabled={starting || !socketReady}
                    >
                      {starting
                        ? "Starting Quiz..."
                        : "Start Quiz"}
                    </button>
                  </>
                )}

                {session.status === "LIVE" && (
                  <div className="lobby-live-message">
                    <span className="live-indicator"></span>
                    <div>
                      <h3>Quiz is LIVE!</h3>
                      <p>
                        Your quiz has started successfully.
                      </p>
                    </div>
                  </div>
                )}

                {session.status === "COMPLETED" && (
                  <div className="lobby-completed-message">
                    <h3>Quiz Completed</h3>
                    <p>This quiz session has ended.</p>
                  </div>
                )}
              </div>
            </>
          )}

          {message && (
            <div className="lobby-feedback success">
              {message}
            </div>
          )}

          {error && (
            <div className="lobby-feedback error">
              {error}
            </div>
          )}

          <button
            className="lobby-back-button"
            onClick={() => navigate("/my-quizzes")}
          >
            ← Back to My Quizzes
          </button>

        </section>

        <footer className="dashboard-footer">
          © 2026 QuizArena. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default HostLobby;