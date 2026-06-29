import mongoose from "mongoose";

// 채팅 메시지 스키마
const messageSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },   // 보낸 사람 이름
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

// 메시지 검색을 위한 텍스트 인덱스
messageSchema.index({ text: "text" });

const Message = mongoose.model("Message", messageSchema);
export default Message;
