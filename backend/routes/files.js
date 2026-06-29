import express from "express";
import File from "../models/File.js";
import auth from "../middleware/auth.js";

const router = express.Router();
router.use(auth); // 모든 파일 API는 로그인 필요

// 경로 합치기 헬퍼: parentPath + name → 전체 경로
const joinPath = (parent, name) =>
  parent === "/" ? `/${name}` : `${parent}/${name}`;

// [전체 트리 조회] GET /api/files
router.get("/", async (req, res) => {
  try {
    const files = await File.find({ owner: req.user.id }).sort({ path: 1 });
    res.json(files);
  } catch (err) {
    res.status(500).json({ message: "파일 목록 조회 실패", error: err.message });
  }
});

// [단일 파일 내용 조회] GET /api/files/:id
router.get("/:id", async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
    if (!file) return res.status(404).json({ message: "파일을 찾을 수 없습니다." });
    res.json(file);
  } catch (err) {
    res.status(500).json({ message: "파일 조회 실패", error: err.message });
  }
});

// [생성] POST /api/files  body: { name, parentPath, type }
router.post("/", async (req, res) => {
  try {
    const { name, parentPath = "/", type } = req.body;
    if (!name || !["file", "folder"].includes(type)) {
      return res.status(400).json({ message: "이름과 타입(file/folder)을 확인해주세요." });
    }

    const path = joinPath(parentPath, name);
    const dup = await File.findOne({ owner: req.user.id, path });
    if (dup) return res.status(409).json({ message: "같은 경로에 이미 존재합니다." });

    const file = await File.create({
      owner: req.user.id, name, path, parentPath, type,
    });
    res.status(201).json(file);
  } catch (err) {
    res.status(500).json({ message: "생성 실패", error: err.message });
  }
});

// [내용 저장] PUT /api/files/:id  body: { content }
router.put("/:id", async (req, res) => {
  try {
    const { content } = req.body;
    const file = await File.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { content },
      { new: true }
    );
    if (!file) return res.status(404).json({ message: "파일을 찾을 수 없습니다." });
    res.json(file);
  } catch (err) {
    res.status(500).json({ message: "저장 실패", error: err.message });
  }
});

// [삭제] DELETE /api/files/:id  (폴더면 하위 항목까지 삭제)
router.delete("/:id", async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
    if (!file) return res.status(404).json({ message: "파일을 찾을 수 없습니다." });

    if (file.type === "folder") {
      // 해당 폴더 경로로 시작하는 모든 하위 항목 삭제
      await File.deleteMany({
        owner: req.user.id,
        path: { $regex: `^${file.path}(/|$)` },
      });
    } else {
      await file.deleteOne();
    }
    res.json({ message: "삭제되었습니다.", id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: "삭제 실패", error: err.message });
  }
});

export default router;
