import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { formatDateTime } from "../labels";

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  // ROOMS-FEATURE: NOTIFICATIONS - tải thông báo của người đang đăng nhập.
  async function load() {
    try {
      setItems(await apiFetch("/api/notifications"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  // ROOMS-FEATURE: NOTIFICATIONS - đánh dấu một thông báo đã đọc.
  async function markRead(n) {
    if (n.seen) return;
    try {
      await apiFetch(`/api/notifications/${n.id}/read`, { method: "PUT" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  // ROOMS-FEATURE: NOTIFICATIONS - đánh dấu tất cả thông báo đã đọc.
  async function markAll() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PUT" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>Thông báo</h1>
      {error && <p className="error">{error}</p>}
      <p className="mb-3"><button onClick={markAll}>Đánh dấu tất cả đã đọc</button></p>

      {items.length === 0 && <p className="text-gray-500">Chưa có thông báo nào</p>}
      <ul className="space-y-2">
        {items.map((n) => (
          <li key={n.id} onClick={() => markRead(n)}
            className={"cursor-pointer rounded-lg px-4 py-3 shadow-sm " +
              (n.seen ? "bg-white text-gray-500" : "border-l-4 border-brand bg-blue-50 font-medium")}>
            <p>{n.message}</p>
            <p className="mt-1 text-xs text-gray-400">{formatDateTime(n.createdAt)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
