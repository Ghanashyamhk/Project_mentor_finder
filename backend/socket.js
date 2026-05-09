const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

let io;

/* ================= INIT SOCKET ================= */
const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  /* ================= AUTH MIDDLEWARE ================= */
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    console.log(" User connected:", socket.id);

    /* ===== JOIN ROOM ===== */
    socket.on("join", (roomId) => {
      socket.join(roomId);
      console.log(`User joined room ${roomId}`);
    });

    /* ===== SEND MESSAGE ===== */
    socket.on("sendMessage", ({ projectId, senderId, senderName, message }) => {
      console.log("💬 Message:", message);

      // Use senderId from socket if not provided
      const finalSenderId = senderId || socket.user.id;
      const finalSenderName = senderName || socket.user.name;

      socket.to(projectId).emit("receiveMessage", {
        senderId: finalSenderId,
        senderName: finalSenderName,
        message,
        time: new Date()
      });
    });

    /* ===== DISCONNECT ===== */
    socket.on("disconnect", () => {
      console.log(" User disconnected:", socket.id);
    });
  });
};

/* ================= GET IO ================= */
const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

module.exports = { initSocket, getIO };
