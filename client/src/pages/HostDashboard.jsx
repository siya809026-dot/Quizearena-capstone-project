import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function HostDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="host-dashboard">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">

        <div className="sidebar-brand">
          <div className="brand-icon">Q</div>
          <span>QuizArena</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-navigation">

          <button className="sidebar-link active">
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

      {/* Main Dashboard */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">

          <p className="header-breadcrumb">
            Dashboard
          </p>

          <div className="header-profile">

            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "H"}
            </div>

            <div>
              <p className="profile-name">
                {user?.name || "Host"}
              </p>

              <p className="profile-role">
                Host Account
              </p>
            </div>

          </div>

        </header>

        {/* Welcome */}
        <section className="welcome-section">

          <div>
            <p className="welcome-label">
              YOUR WORKSPACE
            </p>

            <h1>
              Welcome back, {user?.name?.split(" ")[0] || "Host"}
            </h1>

            <p className="welcome-description">
              Create quizzes, host live sessions and track student performance.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("/create-quiz")}
          >
            + Create Quiz
          </button>

        </section>

        {/* Recent Quizzes */}
        <section className="recent-quizzes">

          <div className="recent-header">
            <div>
              <h2>Recent Quizzes</h2>
              <p>Your recently created quizzes will appear here.</p>
            </div>
          </div>

          <div className="empty-state">

            <div className="empty-state-icon">
              ▤
            </div>

            <h3>Your quizzes will appear here</h3>

            <p>
              Once you create a quiz, you can manage it from this dashboard.
            </p>

          </div>

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          <span>QuizArena © 2026</span>
          <span>Learn. Play. Compete.</span>
        </footer>

      </main>

    </div>
  );
}

export default HostDashboard;