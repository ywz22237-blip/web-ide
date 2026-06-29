import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import * as api from "../api/fileApi.js";
import FileTree from "../components/FileTree.jsx";
import CodeEditor from "../components/CodeEditor.jsx";
import ChatPanel from "../components/ChatPanel.jsx";
import "./IDE.css";

export default function IDE() {
  const { user, logout } = useAuth();
  const [files, setFiles] = useState([]);
  const [tabs, setTabs] = useState([]);            // 열린 파일들 [{...file, content}]
  const [activeId, setActiveId] = useState(null);
  const [dirty, setDirty] = useState({});          // { fileId: true } 저장 안 된 변경
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(true);

  const activeTab = tabs.find((t) => t._id === activeId) || null;

  // 파일 트리 로드
  const loadFiles = useCallback(() => {
    api.getFiles().then(setFiles).catch(() => {});
  }, []);
  useEffect(() => { loadFiles(); }, [loadFiles]);

  // 파일 열기 (내용 로드 후 탭 추가)
  const openFile = async (node) => {
    if (node.type !== "file") return;
    if (tabs.some((t) => t._id === node._id)) { setActiveId(node._id); return; }
    try {
      const full = await api.getFile(node._id);
      setTabs((prev) => [...prev, full]);
      setActiveId(full._id);
    } catch {}
  };

  // 탭 닫기
  const closeTab = (id, e) => {
    e?.stopPropagation();
    setTabs((prev) => prev.filter((t) => t._id !== id));
    if (activeId === id) {
      const rest = tabs.filter((t) => t._id !== id);
      setActiveId(rest.length ? rest[rest.length - 1]._id : null);
    }
  };

  // 에디터 내용 변경
  const onEditorChange = (val) => {
    setTabs((prev) => prev.map((t) => (t._id === activeId ? { ...t, content: val } : t)));
    setDirty((prev) => ({ ...prev, [activeId]: true }));
  };

  // 저장
  const saveActive = useCallback(async () => {
    if (!activeTab) return;
    try {
      await api.saveFile(activeTab._id, activeTab.content);
      setDirty((prev) => ({ ...prev, [activeTab._id]: false }));
    } catch {}
  }, [activeTab]);

  // Ctrl+S / Cmd+S 저장
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        saveActive();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [saveActive]);

  // 생성
  const createNode = async (type, parentPath) => {
    const name = window.prompt(`새 ${type === "folder" ? "폴더" : "파일"} 이름:`);
    if (!name) return;
    try {
      await api.createFile({ name: name.trim(), parentPath, type });
      loadFiles();
    } catch (err) {
      alert(err.response?.data?.message || "생성 실패");
    }
  };

  // 삭제
  const deleteNode = async (node) => {
    if (!window.confirm(`'${node.name}'을(를) 삭제할까요?`)) return;
    try {
      await api.deleteFile(node._id);
      setTabs((prev) => prev.filter((t) => t._id !== node._id));
      if (activeId === node._id) setActiveId(null);
      loadFiles();
    } catch {}
  };

  return (
    <div className="ide">
      {/* 헤더 */}
      <header className="ide-header">
        <div className="ide-header-left">
          <button className="icon-btn" onClick={() => setSidebarOpen((v) => !v)} title="탐색기 토글">☰</button>
          <span className="ide-logo">&lt;/&gt; Web IDE</span>
        </div>
        <div className="ide-header-right">
          <button className="ghost-btn" onClick={saveActive} disabled={!activeTab}>저장</button>
          <button className="ghost-btn" onClick={() => setChatOpen((v) => !v)}>
            {chatOpen ? "채팅 닫기" : "채팅 열기"}
          </button>
          <span className="ide-user">{user?.username}</span>
          <button className="ghost-btn" onClick={logout}>로그아웃</button>
        </div>
      </header>

      {/* 본문 3분할 */}
      <div className="ide-body">
        {sidebarOpen && (
          <aside className="ide-sidebar">
            <FileTree files={files} onOpen={openFile} onCreate={createNode}
              onDelete={deleteNode} activeId={activeId} />
          </aside>
        )}

        <main className="ide-editor">
          {/* 탭 바 */}
          {tabs.length > 0 && (
            <div className="tabbar">
              {tabs.map((t) => (
                <div key={t._id}
                  className={`tab ${activeId === t._id ? "active" : ""}`}
                  onClick={() => setActiveId(t._id)}>
                  <span>{t.name}{dirty[t._id] ? " ●" : ""}</span>
                  <button className="tab-close" onClick={(e) => closeTab(t._id, e)}>×</button>
                </div>
              ))}
            </div>
          )}
          <div className="editor-area">
            <CodeEditor file={activeTab} value={activeTab?.content ?? ""} onChange={onEditorChange} />
          </div>
        </main>

        {chatOpen && (
          <aside className="ide-chat">
            <ChatPanel username={user?.username} />
          </aside>
        )}
      </div>
    </div>
  );
}
