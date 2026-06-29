import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// 토큰 발급 헬퍼
const sign = (user) =>
  jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

// [회원가입] POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "모든 항목을 입력해주세요." });
    }
    if (password.length < 4) {
      return res.status(400).json({ message: "비밀번호는 4자 이상이어야 합니다." });
    }

    // 중복 확인
    const exists = await User.findOne({ $or: [{ username }, { email }] });
    if (exists) {
      return res.status(409).json({ message: "이미 존재하는 사용자명 또는 이메일입니다." });
    }

    const user = await User.create({ username, email, password });
    const token = sign(user);
    res.status(201).json({ token, user: { id: user._id, username, email } });
  } catch (err) {
    res.status(500).json({ message: "회원가입 중 오류가 발생했습니다.", error: err.message });
  }
});

// [로그인] POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "사용자명 또는 비밀번호가 올바르지 않습니다." });
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({ message: "사용자명 또는 비밀번호가 올바르지 않습니다." });
    }

    const token = sign(user);
    res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "로그인 중 오류가 발생했습니다.", error: err.message });
  }
});

// [비밀번호 재설정] POST /api/auth/reset-password
// 과제 수준 간소화: username + email 일치 확인 후 새 비밀번호로 변경
// (실제 서비스는 이메일 인증 토큰을 사용해야 함)
router.post("/reset-password", async (req, res) => {
  try {
    const { username, email, newPassword } = req.body;
    if (!username || !email || !newPassword) {
      return res.status(400).json({ message: "모든 항목을 입력해주세요." });
    }

    const user = await User.findOne({ username, email });
    if (!user) {
      return res.status(404).json({ message: "일치하는 계정을 찾을 수 없습니다." });
    }

    user.password = newPassword; // pre-save 훅에서 자동 해싱
    await user.save();
    res.json({ message: "비밀번호가 변경되었습니다. 다시 로그인해주세요." });
  } catch (err) {
    res.status(500).json({ message: "비밀번호 재설정 중 오류가 발생했습니다.", error: err.message });
  }
});

export default router;
