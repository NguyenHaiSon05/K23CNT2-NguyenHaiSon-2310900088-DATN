import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import { canCancelBooking, formatDate, formatTime, promptCancellationReason } from "../labels";

const STATUS_BADGE = {
  PENDING: <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">Chờ duyệt</span>,
  APPROVED: <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">Đã duyệt</span>,
  REJECTED: <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">Bị từ chối</span>,
  CANCELLED: <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">Đã hủy</span>,
};

export default function MyBookingsPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  // ROOMS-FEATURE: BOOKING_HISTORY_CANCEL - tải lịch đặt của tài khoản hiện tại.
  async function load() {
    try {
      setItems(await apiFetch("/api/bookings/my"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  // ROOMS-FEATURE: BOOKING_HISTORY_CANCEL - gửi yêu cầu hủy lượt đặt.
  async function handleCancel(b) {
    const reason = promptCancellationReason();
    if (reason === null) return;
    if (!window.confirm(`Hủy đặt phòng ${b.roomCode} ngày ${formatDate(b.bookingDate)}?\nLý do: ${reason}`)) return;
    setError("");
    try {
      await apiFetch(`/api/bookings/${b.id}/cancel`, {
        method: "PUT",
        body: JSON.stringify({ reason }),
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container">
      <p><Link to="/">← Danh sách phòng</Link></p>
      <h1>Lịch đặt phòng của tôi</h1>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Phòng</th><th>Ngày</th><th>Giờ</th><th>Mục đích</th><th>Trạng thái</th><th>Lý do hủy</th><th></th></tr>
        </thead>
        <tbody>
          {items.length === 0 && <tr><td colSpan={7}>Bạn chưa có lượt đặt nào</td></tr>}
          {items.map((b) => (
            <tr key={b.id}>
              <td>{b.roomCode}</td>
              <td>{formatDate(b.bookingDate)}</td>
              <td>{formatTime(b.startTime)} - {formatTime(b.endTime)}</td>
              <td>{b.purpose}</td>
              <td>{STATUS_BADGE[b.status] || b.status}</td>
              <td>{b.cancellationReason || "—"}</td>
              <td>
                {canCancelBooking(b) ? (
                  <button onClick={() => handleCancel(b)}>Hủy</button>
                ) : (b.status === "PENDING" || b.status === "APPROVED") ? (
                  <span className="text-xs text-gray-500">Đã đến giờ bắt đầu</span>
                ) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
