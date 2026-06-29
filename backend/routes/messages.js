import express from "express";
import Message from "../models/Message.js";
import auth from "../middleware/auth.js";

const router = express.Router();
router.use(auth);

// [최근 메시지 조회] GET /api/messages
// 최근 100개를 시간순으로 반환
router.get("/", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(100);
    res.json(messages.reverse());
  } catch (err) {
    res.status(500).json({ message: "메시지 조회 실패", error: err.message });
  }
});

// [메시지 검색] GET /api/messages/search?q=키워드
router.get("/search", async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json([]);

    // 부분 일치 검색 (대소문자 무시)
    const messages = await Message.find({
      text: { $regex: q, $options: "i" },
    })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "검색 실패", error: err.message });
  }
});

export default router;
