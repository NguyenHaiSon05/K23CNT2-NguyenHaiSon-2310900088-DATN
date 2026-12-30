import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch, logout } from "../api";
import { ROLE_TEXT } from "../labels";

export default function AccountPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [emailChangeError, setEmailChangeError] = useState("");
  const [emailChangeMessage, setEmailChangeMessage] = useState("");
  const [emailChangeSubmitting, setEmailChangeSubmitting] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isMounted = true;
    apiFetch("/api/account/me")
      .then((data) => {
        if (isMounted) setProfile(data);
      })
      .catch((err) => {
        if (isMounted) setProfileError(err.message);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // ROOMS-FEATURE: EMAIL_CHANGE - yêu cầu xác minh địa chỉ email mới.
  async function handleEmailChange(e) {
    e.preventDefault();
    setEmailChangeError("");
    setEmailChangeMessage("");
    setEmailChangeSubmitting(true);

    try {
      const response = await apiFetch("/api/account/email-change/request", {
        method: "POST",
        body: JSON.stringify({ newEmail, currentPassword: emailCurrentPassword }),
      });
      setEmailChangeMessage(response.message);
      setNewEmail("");
      setEmailCurrentPassword("");
    } catch (err) {
      setEmailChangeError(err.message);
    } finally {
      setEmailChangeSubmitting(false);
    }
  }

  // ROOMS-FEATURE: ACCOUNT_PASSWORD - đổi mật khẩu từ trang tài khoản.
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (newPassword !== confirm) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }
    try {
      await apiFetch("/api/account/change-password", {
        method: "PUT",
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      setMessage("Đổi mật khẩu thành công. Đang chuyển về trang đăng nhập...");
      setOldPassword("");
      setNewPassword("");
      setConfirm("");
      window.setTimeout(() => {
        logout();
        navigate("/login", { replace: true });
      }, 1200);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-md">
      <h1>Tài khoản của tôi</h1>
      <div className="mb-6 rounded-lg bg-white p-4 text-sm shadow-sm">
        {profileError ? <p className="error">{profileError}</p> : (
          <>
            <p>Họ tên: <b>{profile?.fullName || "Đang tải..."}</b></p>
            <p>Tên đăng nhập: <b>{profile?.username || "Đang tải..."}</b></p>
            <p>Email: <b>{profile ? (profile.email || "Chưa cập nhật email") : "Đang tải..."}</b></p>
            <p>Vai trò: <b>{ROLE_TEXT[profile?.role] || profile?.role || "Đang tải..."}</b></p>
          </>
        )}
      </div>

      <h3>Đổi email</h3>
      <p className="mb-3 text-sm text-gray-600">
        Email hiện tại chỉ thay đổi sau khi bạn xác minh liên kết gửi đến email mới.
      </p>
      {emailChangeError && <p className="error">{emailChangeError}</p>}
      {emailChangeMessage && (
        <p className="mb-3 rounded bg-green-50 px-3 py-2 text-green-700">{emailChangeMessage}</p>
      )}
      <form onSubmit={handleEmailChange} className="mb-6 space-y-3">
        <input type="email" required placeholder="Email mới" value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)} className="w-full" />
        <input type="password" required placeholder="Mật khẩu hiện tại để xác nhận" value={emailCurrentPassword}
          onChange={(e) => setEmailCurrentPassword(e.target.value)} className="w-full" />
        <button type="submit" disabled={emailChangeSubmitting}>
          {emailChangeSubmitting ? "Đang gửi..." : "Gửi liên kết xác minh"}
        </button>
      </form>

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
