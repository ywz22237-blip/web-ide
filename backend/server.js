import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/auth.js";
import fileRoutes from "./routes/files.js";
import messageRoutes from "./routes/messages.js";
import initChat from "./socket/chat.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// ===== 미들웨어 =====
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "5mb" })); // 코드 파일 저장용으로 여유

// ===== REST 라우트 =====
app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (req, res) => res.send("Web IDE API 서버 실행 중"));

// ===== Socket.io (채팅) =====
const io = new Server(server, { cors: { origin: CLIENT_URL } });
initChat(io);

// ===== DB 연결 후 서버 시작 =====
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB 연결 성공");
    server.listen(PORT, () => console.log(`🚀 서버 실행 중: http://localhost:${PORT}`));
  })
  .catch((err) => console.error("❌ MongoDB 연결 실패:", err.message));
