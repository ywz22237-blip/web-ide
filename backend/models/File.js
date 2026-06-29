import mongoose from "mongoose";

// 파일 / 폴더 스키마 (사용자별 프로젝트 트리)
// - path: 전체 경로 (예: "/src/App.js"). 트리 식별의 기준
// - parentPath: 부모 폴더 경로 (예: "/src"). 루트는 "/"
// - type: "file" 또는 "folder"
const fileSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    path: { type: String, required: true },
    parentPath: { type: String, default: "/" },
    type: { type: String, enum: ["file", "folder"], required: true },
    content: { type: String, default: "" }, // 폴더는 빈 문자열
  },
  { timestamps: true }
);

// 같은 사용자 내에서 경로는 유일
fileSchema.index({ owner: 1, path: 1 }, { unique: true });

const File = mongoose.model("File", fileSchema);
export default File;
