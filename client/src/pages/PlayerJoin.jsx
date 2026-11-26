import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function PlayerJoin() {
  const { accessToken } = useAuth();
  const navigate = useNavigate();

  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleJoinQuiz = async (e) => {
    e.preventDefault();

    setError("");

    const formattedCode = joinCode.trim().toUpperCase();

    if (!/^[A-Z0-9]{6}$/.test(formattedCode)) {
      setError("Please enter a valid 6-character Join Code.");
      return;
    }

    if (!accessToken) {
      setError("Your login session has expired. Please login again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/sessions/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          joinCode: formattedCode,
        }),
      });

      const responseText = await response.text();

      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          "Server returned an invalid response. Please check your API URL."
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to join quiz.");
      }

      if (!data.joinCode) {
        throw new Error("Join Code was not returned by the server.");
      }

      navigate(`/live-quiz/${data.joinCode}`);
    } catch (err) {
      console.error("Join Quiz Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="player-join-page">

      <div className="player-join-card">

        {/* Brand */}
        <div className="player-join-brand">
          <span className="player-brand-icon">Q</span>
          <span>QuizArena</span>
        </div>

        {/* Heading */}
        <div className="player-join-heading">
          <span className="player-join-label">
            STUDENT PORTAL
          </span>

          <h1>Join a Quiz</h1>

          <p>
            Enter the code shared by your host to join the live quiz.
          </p>
        </div>

        {/* Join Form */}
        <form onSubmit={handleJoinQuiz}>

          <label htmlFor="joinCode">
            Quiz Join Code
          </label>

          <input
            id="joinCode"
            type="text"
            placeholder="E.g. 82DD76"
            value={joinCode}
            onChange={(e) => {
              setJoinCode(
                e.target.value
                  .replace(/[^a-zA-Z0-9]/g, "")
                  .slice(0, 6)
                  .toUpperCase()
              );
              setError("");
            }}
            maxLength={6}
            autoComplete="off"
            disabled={loading}
          />

          <p className="player-join-hint">
            Enter the 6-character code provided by your teacher.
          </p>

          {error && (
            <div className="player-join-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="player-join-button"
            disabled={loading}
          >
            {loading ? "Joining Quiz..." : "Join Quiz"}
          </button>

        </form>

        {/* Footer */}
        <button
          className="player-join-back"
          onClick={() => navigate("/")}
          type="button"
        >
          ← Back to Home
        </button>

      </div>

      <p className="player-join-footer">
        © 2026 QuizArena. All rights reserved.
      </p>

    </div>
  );
}

export default PlayerJoin;