import Editor from "@monaco-editor/react";

// 파일 확장자로 Monaco 언어 모드 추론
function langFromName(name = "") {
  const ext = name.split(".").pop().toLowerCase();
  const map = {
    js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
    json: "json", html: "html", css: "css", scss: "scss",
    py: "python", java: "java", c: "c", cpp: "cpp", cs: "csharp",
    go: "go", rs: "rust", rb: "ruby", php: "php", sql: "sql",
    md: "markdown", xml: "xml", yml: "yaml", yaml: "yaml", sh: "shell",
  };
  return map[ext] || "plaintext";
}

export default function CodeEditor({ file, value, onChange }) {
  if (!file) {
    return (
      <div className="editor-empty">
        <div>
          <div className="editor-empty-logo">&lt;/&gt;</div>
          <p>왼쪽 탐색기에서 파일을 열어 편집을 시작하세요</p>
        </div>
      </div>
    );
  }

  return (
    <Editor
      height="100%"
      theme="vs-dark"
      language={langFromName(file.name)}
      value={value}
      onChange={(v) => onChange(v ?? "")}
      options={{
        fontSize: 14,
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
      }}
    />
  );
}
