import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { resetPassword } from "../api/authApi.js";
import "./Auth.css";

export default function ResetPassword() {
  const [form, setForm] = useState({ username: "", email: "", newPassword: "" });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(""); setMsg(""); setLoading(true);
    try {
      const data = await resetPassword(form);
      setMsg(data.message);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "재설정에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1 className="auth-logo">&lt;/&gt; Web IDE</h1>
        <p className="auth-sub">비밀번호 재설정</p>

        {error && <div className="auth-error">{error}</div>}
        {msg && <div className="auth-success">{msg}</div>}

        <input name="username" placeholder="사용자명" value={form.username} onChange={onChange} />
        <input name="email" type="email" placeholder="가입한 이메일" value={form.email} onChange={onChange} />
        <input name="newPassword" type="password" placeholder="새 비밀번호 (4자 이상)"
          value={form.newPassword} onChange={onChange} />

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? "처리 중..." : "비밀번호 변경"}
        </button>

        <div className="auth-links">
          <Link to="/login">로그인으로 돌아가기</Link>
        </div>
      </form>
    </div>
  );
}
