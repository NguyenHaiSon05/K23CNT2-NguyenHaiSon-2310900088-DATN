import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch("http://localhost:8080/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || "Không gửi được yêu cầu khôi phục mật khẩu");
      }
      setMessage(data?.message || "Nếu email được đăng ký, hướng dẫn khôi phục sẽ được gửi đến địa chỉ đó.");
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
          <h1 className="mt-2 !mb-1 !text-xl">Quên mật khẩu</h1>
          <p className="text-sm text-gray-500">Nhập email đã đăng ký với tài khoản RoomS.</p>
        </div>

        {error && <p className="error mb-3">{error}</p>}
        {message && <p className="mb-3 rounded bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}

        {!message && (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="email" required placeholder="Email trường" value={email}
              onChange={(e) => setEmail(e.target.value)} className="w-full" />
            <button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Đang gửi..." : "Gửi hướng dẫn khôi phục"}
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-blue-700 hover:underline">Quay lại đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
