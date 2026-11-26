import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function MyQuizzes() {
  const { accessToken, user, logout } = useAuth();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await fetch(`${API_URL}/quizzes`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch quizzes");
        }

        setQuizzes(data.quizzes || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (accessToken) {
      fetchQuizzes();
    }
  }, [accessToken]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="host-dashboard">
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

          <button className="sidebar-link active">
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

      <main className="dashboard-main">
        <header className="dashboard-header">
          <p className="header-breadcrumb">My Quizzes</p>

          <div className="header-profile">
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "H"}
            </div>

            <div>
              <p className="profile-name">{user?.name || "Host"}</p>
              <p className="profile-role">Host Account</p>
            </div>
          </div>
        </header>

        <section className="quiz-page-heading">
          <div>
            <p className="welcome-label">QUIZ MANAGEMENT</p>
            <h1>My Quizzes</h1>
            <p>
              Create, manage and host your quizzes from one place.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("/create-quiz")}
          >
            + Create Quiz
          </button>
        </section>

        <section className="quiz-library">
          <div className="quiz-library-header">
            <div>
              <h2>All Quizzes</h2>
              <p>
                {quizzes.length} {quizzes.length === 1 ? "quiz" : "quizzes"} created
              </p>
            </div>
          </div>

          {loading && (
            <div className="quiz-message">
              Loading your quizzes...
            </div>
          )}

          {error && (
            <div className="quiz-error">
              {error}
            </div>
          )}

          {!loading && !error && quizzes.length === 0 && (
            <div className="quiz-empty-state">
              <div className="empty-state-icon">▤</div>
              <h3>No quizzes yet</h3>
              <p>
                Create your first quiz and it will appear here.
              </p>
              <button
                className="primary-button"
                onClick={() => navigate("/create-quiz")}
              >
                Create Your First Quiz
              </button>
            </div>
          )}

          {!loading && !error && quizzes.length > 0 && (
            <div className="quiz-list">
              {quizzes.map((quiz) => (
                <article className="quiz-card" key={quiz._id}>
                  <div className="quiz-card-top">
                    <div className="quiz-card-icon">Q</div>

                    <span
                      className={`quiz-status ${
                        quiz.status === "PUBLISHED"
                          ? "published"
                          : "draft"
                      }`}
                    >
                      {quiz.status || "DRAFT"}
                    </span>
                  </div>

                  <div className="quiz-card-info">
                    <h3>{quiz.title}</h3>

                    <p className="quiz-description">
                      {quiz.description || "No description added."}
                    </p>
                  </div>

                  <div className="quiz-card-meta">
                    <span>◷</span>
                    {quiz.timePerQuestion} seconds per question
                  </div>

                  <div className="quiz-card-divider"></div>

                  <div className="quiz-card-actions">
                    <button
                      className="secondary-button"
                      onClick={() =>
                        navigate(`/add-questions/${quiz._id}`)
                      }
                    >
                      Add Questions
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() =>
                        navigate(`/view-questions/${quiz._id}`)
                      }
                    >
                      View Questions
                    </button>

                    <button
                      className="primary-button"
                      onClick={() =>
                        navigate(`/create-session/${quiz._id}`)
                      }
                    >
                      Host Live Quiz
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>QuizArena © 2026</span>
          <span>Learn. Play. Compete.</span>
        </footer>
      </main>
    </div>
  );
}

export default MyQuizzes;