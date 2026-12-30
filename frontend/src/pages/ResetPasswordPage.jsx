import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { logout } from "../api";
import logo from "../assets/logo.png";

export default function ResetPasswordPage() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [token]);

  // ROOMS-FEATURE: PASSWORD_RESET - gửi mật khẩu mới cùng token khôi phục.
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("Liên kết khôi phục không hợp lệ hoặc đã hết hạn");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("http://localhost:8080/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || "Không đặt lại được mật khẩu");
      }
      setMessage(data?.message || "Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.");
      logout();
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Không kết nối được máy chủ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <img src={logo} alt="Đại học Nguyễn Trãi" className="mx-auto h-24 w-24 object-contain" />
          <h1 className="mt-2 !mb-1 !text-xl">Đặt mật khẩu mới</h1>
          <p className="text-sm text-gray-500">Mật khẩu mới cần có ít nhất 6 ký tự.</p>
        </div>

        {error && <p className="error mb-3">{error}</p>}
        {message ? (
          <div>
            <p className="mb-3 rounded bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>
            <Link to="/login" className="text-blue-700 hover:underline">Đến trang đăng nhập</Link>
          </div>
        ) : token ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="password" required minLength={6} placeholder="Mật khẩu mới (từ 6 ký tự)"
              value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full" />
            <input type="password" required minLength={6} placeholder="Nhập lại mật khẩu mới"
              value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full" />
            <button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Đang lưu..." : "Đặt lại mật khẩu"}
            </button>
          </form>
        ) : (
          <p className="error">Liên kết khôi phục không hợp lệ hoặc đã hết hạn.</p>
        )}

        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-blue-700 hover:underline">Quay lại đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
