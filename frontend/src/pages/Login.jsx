import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/authApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

export default function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(form);
      loginSuccess(data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "로그인에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1 className="auth-logo">&lt;/&gt; Web IDE</h1>
        <p className="auth-sub">로그인하고 코딩을 시작하세요</p>

        {error && <div className="auth-error">{error}</div>}

        <input name="username" placeholder="사용자명" value={form.username}
          onChange={onChange} autoComplete="username" />
        <input name="password" type="password" placeholder="비밀번호" value={form.password}
          onChange={onChange} autoComplete="current-password" />

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? "로그인 중..." : "로그인"}
        </button>

        <div className="auth-links">
          <Link to="/register">회원가입</Link>
          <Link to="/reset-password">비밀번호 찾기</Link>
        </div>
      </form>
    </div>
  );
}
