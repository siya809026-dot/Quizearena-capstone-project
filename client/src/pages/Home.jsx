import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="landing-page">
      {/* Navbar */}
      <nav className="landing-navbar">
        <Link to="/" className="landing-logo">
          QuizArena
        </Link>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <Link to="/login">Login</Link>
          <Link to="/register" className="landing-register">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <p className="landing-label">LIVE QUIZ PLATFORM</p>

        <h1>
          Live quizzes,
          <br />
          made simple.
        </h1>

        <p className="landing-description">
          Create quizzes, invite students with a unique join code,
          and view results in real time.
        </p>

        <div className="landing-actions">
          <Link to="/login" className="landing-primary-button">
            Host a Quiz
          </Link>

          <Link to="/join" className="landing-secondary-button">
            Join a Quiz
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features" id="features">
        <h2>Our Features</h2>
        <p className="landing-section-description">
          Everything you need to conduct interactive quizzes.
        </p>

        <div className="landing-feature-list">
          <div>
            <h3>Quiz Creation</h3>
            <p>Create and manage quizzes with multiple-choice questions.</p>
          </div>

          <div>
            <h3>Live Participation</h3>
            <p>Let students participate using a unique joining code.</p>
          </div>

          <div>
            <h3>Live Leaderboard</h3>
            <p>Display scores and rankings as the quiz progresses.</p>
          </div>

          <div>
            <h3>Quiz Analytics</h3>
            <p>Review participant performance and quiz results.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-how-it-works" id="how-it-works">
        <h2>How It Works</h2>

        <div className="landing-steps">
          <div>
            <span>01</span>
            <h3>Create</h3>
            <p>Hosts create a quiz and add questions.</p>
          </div>

          <div>
            <span>02</span>
            <h3>Join</h3>
            <p>Students enter the unique quiz code.</p>
          </div>

          <div>
            <span>03</span>
            <h3>Compete</h3>
            <p>Answer questions and view the leaderboard.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <span>QuizArena</span>
        <p>© 2026 QuizArena. All rights reserved.</p>
      </footer>
    </main>
  );
}

export default Home;