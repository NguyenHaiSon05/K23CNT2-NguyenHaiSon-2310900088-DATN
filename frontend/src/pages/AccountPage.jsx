import { useState } from "react";
import { apiFetch, getAuth } from "../api";
import { ROLE_TEXT } from "../labels";

export default function AccountPage() {
  const auth = getAuth();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (newPassword !== confirm) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }
    try {
      const res = await apiFetch("/api/account/change-password", {
        method: "PUT",
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      setMessage(res.message);
      setOldPassword("");
      setNewPassword("");
      setConfirm("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-md">
      <h1>Tài khoản của tôi</h1>
      <div className="mb-6 rounded-lg bg-white p-4 text-sm shadow-sm">
        <p>Họ tên: <b>{auth?.fullName}</b></p>
        <p>Tên đăng nhập: <b>{auth?.username}</b></p>
        <p>Vai trò: <b>{ROLE_TEXT[auth?.role] || auth?.role}</b></p>
      </div>

      <h3>Đổi mật khẩu</h3>
      {error && <p className="error">{error}</p>}
      {message && <p className="mb-3 rounded bg-green-50 px-3 py-2 text-green-700">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="password" placeholder="Mật khẩu hiện tại" value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)} className="w-full" />
        <input type="password" placeholder="Mật khẩu mới (từ 6 ký tự)" value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)} className="w-full" />
        <input type="password" placeholder="Nhập lại mật khẩu mới" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} className="w-full" />
        <button type="submit">Đổi mật khẩu</button>
      </form>
    </div>
  );
}