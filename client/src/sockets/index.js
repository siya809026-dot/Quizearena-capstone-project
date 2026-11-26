import { io } from "socket.io-client";

let socket = null;
let currentToken = null;

export const connectSocket = (token) => {
  if (!token) {
    console.error("Access token is required");
    return null;
  }

  // Reuse connection only if the token is the same
  if (socket && currentToken === token) {
    return socket;
  }

  // Disconnect old user's socket
  if (socket) {
    socket.disconnect();
    socket = null;
  }

  currentToken = token;

  socket = io(
    import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
    {
      auth: { token },
      transports: ["websocket"]
    }
  );

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error.message);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentToken = null;
  }
};