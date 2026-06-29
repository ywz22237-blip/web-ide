import { useState } from "react";

// 평면 파일 배열을 부모-자식 트리로 변환
function buildTree(files) {
  const byParent = {};
  files.forEach((f) => {
    (byParent[f.parentPath] = byParent[f.parentPath] || []).push(f);
  });
  // 폴더 먼저, 그다음 이름순
  Object.values(byParent).forEach((arr) =>
    arr.sort((a, b) =>
      a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1
    )
  );
  return byParent;
}

// 재귀 노드
function Node({ node, byParent, depth, onOpen, onDelete, activeId }) {
  const [open, setOpen] = useState(true);
  const children = byParent[node.path] || [];
  const isFolder = node.type === "folder";

  return (
    <div>
      <div
        className={`tree-row ${activeId === node._id ? "active" : ""}`}
        style={{ paddingLeft: 8 + depth * 14 }}
        onClick={() => (isFolder ? setOpen(!open) : onOpen(node))}
      >
        <span className="tree-icon">{isFolder ? (open ? "📂" : "📁") : "📄"}</span>
        <span className="tree-name">{node.name}</span>
        <button
          className="tree-del"
          title="삭제"
          onClick={(e) => { e.stopPropagation(); onDelete(node); }}
        >
          ×
        </button>
      </div>
      {isFolder && open &&
        children.map((c) => (
          <Node key={c._id} node={c} byParent={byParent} depth={depth + 1}
            onOpen={onOpen} onDelete={onDelete} activeId={activeId} />
        ))}
    </div>
  );
}

export default function FileTree({ files, onOpen, onCreate, onDelete, activeId }) {
  const byParent = buildTree(files);
  const roots = byParent["/"] || [];

  return (
    <div className="filetree">
      <div className="filetree-head">
        <span>탐색기</span>
        <div className="filetree-actions">
          <button title="새 파일" onClick={() => onCreate("file", "/")}>＋파일</button>
          <button title="새 폴더" onClick={() => onCreate("folder", "/")}>＋폴더</button>
        </div>
      </div>
      <div className="filetree-body">
        {roots.length === 0 ? (
          <p className="filetree-empty">파일이 없습니다.<br />위 버튼으로 생성하세요.</p>
        ) : (
          roots.map((r) => (
            <Node key={r._id} node={r} byParent={byParent} depth={0}
              onOpen={onOpen} onDelete={onDelete} activeId={activeId} />
          ))
        )}
      </div>
    </div>
  );
}
