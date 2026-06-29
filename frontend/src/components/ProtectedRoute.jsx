import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// 로그인한 사용자만 접근 가능. 아니면 /login으로 리다이렉트
export default function ProtectedRoute({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return null; // 복원 중에는 아무것도 안 그림
  return user ? children : <Navigate to="/login" replace />;
}
