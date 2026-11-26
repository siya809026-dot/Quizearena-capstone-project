import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [role, setRole] = useState("PLAYER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await login(email, password, role);

      if (data.user.role === "HOST") {
        navigate("/host");
      } else {
        navigate("/join");
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <nav className="login-navbar">
        <Link to="/" className="login-logo">
          QuizArena
        </Link>

        <Link to="/" className="login-home-link">
          Back to Home
        </Link>
      </nav>

      <section className="login-container">
        <div className="login-card">
          <div className="login-heading">
            <h1>Welcome Back</h1>
            <p>Sign in to continue to QuizArena.</p>
          </div>

          <div className="login-role-section">
            <h3>Select Your Role</h3>

            <div className="login-role-options">
              <button
                type="button"
                className={`login-role-button ${
                  role === "HOST" ? "active" : ""
                }`}
                onClick={() => {
                  setRole("HOST");
                  setError("");
                }}
              >
                Host
              </button>

              <button
                type="button"
                className={`login-role-button ${
                  role === "PLAYER" ? "active" : ""
                }`}
                onClick={() => {
                  setRole("PLAYER");
                  setError("");
                }}
              >
                Student
              </button>
            </div>
          </div>

          <div className="login-form-heading">
            <h2>
              {role === "HOST"
                ? "Host Account Login"
                : "Student Account Login"}
            </h2>
            <p>Enter your account details below.</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-form-group">
              <label htmlFor="login-email">Email Address</label>

              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-form-group">
              <label htmlFor="login-password">Password</label>

              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login to QuizArena"}
            </button>
          </form>

          <div className="login-register-link">
            Don't have a student account?{" "}
            <Link to="/register">Create an account</Link>
          </div>
        </div>
      </section>

      <footer className="login-footer">
        © 2026 QuizArena. All rights reserved.
      </footer>
    </main>
  );
}

export default Login;