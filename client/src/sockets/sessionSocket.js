import { getSocket } from "./index.js";

export const joinSession = (joinCode, callback) => {
  const socket = getSocket();

  if (!socket) {
    callback?.({
      success: false,
      message: "Socket is not connected"
    });
    return;
  }

  socket.emit("join-session", { joinCode }, callback);
};

export const startQuestion = (callback) => {
  const socket = getSocket();

  if (!socket) {
    callback?.({
      success: false,
      message: "Socket is not connected"
    });
    return;
  }

  socket.emit("start-question", callback);
};

export const onQuestionStarted = (handler) => {
  const socket = getSocket();
  if (!socket) return;

  socket.on("question-started", handler);

  return () => {
    socket.off("question-started", handler);
  };
};

export const onQuestionEnded = (handler) => {
  const socket = getSocket();
  if (!socket) return;

  socket.on("question-ended", handler);

  return () => {
    socket.off("question-ended", handler);
  };
};