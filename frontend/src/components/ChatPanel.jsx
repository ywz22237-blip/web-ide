import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { getMessages, searchMessages } from "../api/fileApi.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function ChatPanel({ username }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState(null); // null=검색 안 함
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  // 소켓 연결 + 기존 메시지 로드
  useEffect(() => {
    getMessages().then(setMessages).catch(() => {});

    const token = localStorage.getItem("token");
    const socket = io(API_URL, { auth: { token } });
    socketRef.current = socket;

    socket.on("message", (msg) => setMessages((prev) => [...prev, msg]));
    socket.on("system", (text) =>
      setMessages((prev) => [...prev, { _id: `sys-${Date.now()}`, system: true, text }])
    );

    return () => socket.disconnect();
  }, []);

  // 새 메시지 오면 맨 아래로 스크롤
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    socketRef.current?.emit("message", text);
    setInput("");
  };

  const doSearch = async (e) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) { setResults(null); return; }
    try {
      setResults(await searchMessages(q));
    } catch {
      setResults([]);
    }
  };

  const clearSearch = () => { setSearch(""); setResults(null); };

  return (
    <div className="chat">
      <div className="chat-head">💬 채팅</div>

      {/* 검색 */}
      <form className="chat-search" onSubmit={doSearch}>
        <input placeholder="메시지 검색" value={search}
          onChange={(e) => setSearch(e.target.value)} />
        {results !== null && (
          <button type="button" onClick={clearSearch} title="검색 닫기">×</button>
        )}
      </form>

      {/* 검색 결과 or 실시간 메시지 */}
      <div className="chat-body">
        {results !== null ? (
          <div className="chat-results">
            <div className="chat-results-head">검색 결과 {results.length}건</div>
            {results.map((m) => (
              <div key={m._id} className="chat-msg">
                <span className="chat-user">{m.username}</span>
                <span className="chat-text">{m.text}</span>
              </div>
            ))}
            {results.length === 0 && <p className="chat-empty">결과가 없습니다.</p>}
          </div>
        ) : (
          <>
            {messages.map((m) =>
              m.system ? (
                <div key={m._id} className="chat-system">{m.text}</div>
              ) : (
                <div key={m._id} className={`chat-msg ${m.username === username ? "mine" : ""}`}>
                  <span className="chat-user">{m.username}</span>
                  <span className="chat-text">{m.text}</span>
                </div>
              )
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* 입력 */}
      <form className="chat-input" onSubmit={send}>
        <input placeholder="메시지를 입력하세요" value={input}
          onChange={(e) => setInput(e.target.value)} />
        <button type="submit">전송</button>
      </form>
    </div>
  );
}
