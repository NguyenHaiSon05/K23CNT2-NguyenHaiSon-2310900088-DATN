import { useEffect, useState } from "react";
import { apiFetch } from "../api";

const ACTION_TEXT = {
  LOGIN: "Đăng nhập",
  BOOKING_CREATE: "Đặt phòng",
  BOOKING_APPROVE: "Duyệt đặt phòng",
  BOOKING_REJECT: "Từ chối đặt phòng",
  BOOKING_CANCEL: "Hủy đặt phòng",
  ROOM_CREATE: "Thêm phòng",
  ROOM_UPDATE: "Sửa phòng",
  ROOM_DELETE: "Xóa phòng",
  USER_CREATE: "Tạo tài khoản",
  USER_LOCK: "Khóa tài khoản",
  USER_UNLOCK: "Mở khóa tài khoản",
  USER_RESET_PASSWORD: "Đặt lại mật khẩu",
  PASSWORD_CHANGE: "Đổi mật khẩu",
};

function formatDateTime(iso) {
  const [date, time] = iso.split("T");
  return date.split("-").reverse().join("/") + " " + time.slice(0, 8);
}

// ROOMS-FEATURE: AUDIT_LOG - màn hình xem nhật ký hoạt động.
export default function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/audit-logs").then(setLogs).catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h1>Nhật ký thao tác</h1>
      <p className="mb-3 text-sm text-gray-500">200 thao tác gần nhất.</p>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th><th>Chi tiết</th></tr>
        </thead>
        <tbody>
          {logs.length === 0 && <tr><td colSpan={4}>Chưa có nhật ký</td></tr>}
          {logs.map((l) => (
            <tr key={l.id}>
              <td className="whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
              <td>{l.username}</td>
              <td>{ACTION_TEXT[l.action] || l.action}</td>
              <td>{l.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
