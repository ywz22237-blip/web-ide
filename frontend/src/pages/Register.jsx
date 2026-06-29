import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/authApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

export default function Register() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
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
      const data = await register(form);
      loginSuccess(data); // 가입 즉시 로그인 처리
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "회원가입에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1 className="auth-logo">&lt;/&gt; Web IDE</h1>
        <p className="auth-sub">계정을 만들어 시작하세요</p>

        {error && <div className="auth-error">{error}</div>}

        <input name="username" placeholder="사용자명" value={form.username} onChange={onChange} />
        <input name="email" type="email" placeholder="이메일" value={form.email} onChange={onChange} />
        <input name="password" type="password" placeholder="비밀번호 (4자 이상)"
          value={form.password} onChange={onChange} />

        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? "가입 중..." : "회원가입"}
        </button>

        <div className="auth-links">
          <span>이미 계정이 있나요?</span>
          <Link to="/login">로그인</Link>
        </div>
      </form>
    </div>
  );
}
