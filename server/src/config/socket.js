import { Server } from "socket.io";
import initializeSocketEvents from "../sockets/index.js";
import { corsOrigin } from "./cors.js";

let io;

const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      methods: ["GET", "POST", "PATCH"],
      credentials: true
    }
  });

  // Register socket events
  initializeSocketEvents(io);

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO is not initialized");
  }

  return io;
};

export { initializeSocket, getIO };