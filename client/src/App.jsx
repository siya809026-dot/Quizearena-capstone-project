import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import HostDashboard from "./pages/HostDashboard";
import CreateQuiz from "./pages/CreateQuiz";
import MyQuizzes from "./pages/MyQuizzes";
import AddQuestions from "./pages/AddQuestions";
import ViewQuestions from "./pages/ViewQuestions";
import EditQuestion from "./pages/EditQuestion";
import CreateSession from "./pages/CreateSession";
import HostLobby from "./pages/HostLobby";
import Analytics from "./pages/Analytics";

import PlayerJoin from "./pages/PlayerJoin";
import LiveQuiz from "./pages/LiveQuiz";
import Leaderboard from "./pages/Leaderboard";

import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Host Routes */}

        <Route
          path="/host"
          element={
            <ProtectedRoute allowedRole="HOST">
              <HostDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-quiz"
          element={
            <ProtectedRoute allowedRole="HOST">
              <CreateQuiz />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-quizzes"
          element={
            <ProtectedRoute allowedRole="HOST">
              <MyQuizzes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-questions/:quizId"
          element={
            <ProtectedRoute allowedRole="HOST">
              <AddQuestions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/view-questions/:quizId"
          element={
            <ProtectedRoute allowedRole="HOST">
              <ViewQuestions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-question/:quizId/:questionId"
          element={
            <ProtectedRoute allowedRole="HOST">
              <EditQuestion />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-session/:quizId"
          element={
            <ProtectedRoute allowedRole="HOST">
              <CreateSession />
            </ProtectedRoute>
          }
        />

        <Route
          path="/host-lobby/:joinCode"
          element={
            <ProtectedRoute allowedRole="HOST">
              <HostLobby />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute allowedRole="HOST">
              <Analytics />
            </ProtectedRoute>
          }
        />

        {/* Player Routes */}

        <Route
          path="/join"
          element={
            <ProtectedRoute allowedRole="PLAYER">
              <PlayerJoin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/live-quiz/:joinCode"
          element={
            <ProtectedRoute allowedRole="PLAYER">
              <LiveQuiz />
            </ProtectedRoute>
          }
        />

        {/* Leaderboard */}

        <Route
          path="/leaderboard/:sessionId"
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;