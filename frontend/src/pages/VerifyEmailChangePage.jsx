import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { logout } from "../api";
import logo from "../assets/logo.png";

export default function VerifyEmailChangePage() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") || "");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [token]);

  // ROOMS-FEATURE: EMAIL_CHANGE - xác nhận email mới bằng token trong liên kết.
  async function handleVerify() {
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("http://localhost:8080/api/auth/verify-email-change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || "Không xác minh được email mới");
      }
      setMessage(data?.message || "Email khôi phục đã được thay đổi. Vui lòng đăng nhập lại.");
      logout();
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
          <h1 className="mt-2 !mb-1 !text-xl">Xác minh email khôi phục</h1>
          <p className="text-sm text-gray-500">Liên kết chỉ có thể sử dụng một lần và hết hạn sau 30 phút.</p>
        </div>

        {error && <p className="error mb-3">{error}</p>}
        {message ? (
          <div>
            <p className="mb-3 rounded bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>
            <Link to="/login" className="text-blue-700 hover:underline">Đến trang đăng nhập</Link>
          </div>
        ) : token ? (
          <button type="button" className="w-full" onClick={handleVerify} disabled={submitting}>
            {submitting ? "Đang xác minh..." : "Xác minh và đổi email"}
          </button>
        ) : (
          <p className="error">Liên kết xác minh không hợp lệ hoặc đã hết hạn.</p>
        )}

        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-blue-700 hover:underline">Quay lại đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
