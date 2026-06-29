import jwt from "jsonwebtoken";
import Message from "../models/Message.js";

// Socket.io 채팅 초기화
export default function initChat(io) {
  // 연결 시 JWT 인증 (handshake.auth.token)
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("인증 토큰이 없습니다."));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.username = decoded.username;
      next();
    } catch {
      next(new Error("유효하지 않은 토큰입니다."));
    }
  });

  io.on("connection", (socket) => {
    console.log(`💬 ${socket.username} 채팅 접속`);

    // 접속 알림 (본인 제외 전체)
    socket.broadcast.emit("system", `${socket.username}님이 입장했습니다.`);

    // 메시지 수신 → DB 저장 → 전체 브로드캐스트
    socket.on("message", async (text) => {
      const trimmed = (text || "").trim();
      if (!trimmed) return;
      try {
        const msg = await Message.create({ username: socket.username, text: trimmed });
        io.emit("message", {
          _id: msg._id,
          username: msg.username,
          text: msg.text,
          createdAt: msg.createdAt,
        });
      } catch (err) {
        socket.emit("error_message", "메시지 전송에 실패했습니다.");
      }
    });

    socket.on("disconnect", () => {
      socket.broadcast.emit("system", `${socket.username}님이 퇴장했습니다.`);
      console.log(`💬 ${socket.username} 채팅 종료`);
    });
  });
}
