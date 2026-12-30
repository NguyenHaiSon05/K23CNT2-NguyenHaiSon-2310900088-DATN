import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { Badge, canCancelBooking, formatDate, formatTime, promptCancellationReason } from "../labels";

const EMPTY_FILTERS = {
  from: "",
  to: "",
  roomId: "",
  status: "",
  requester: "",
};

const STATUS_INFO = {
  PENDING: { label: "Chờ duyệt", color: "yellow" },
  APPROVED: { label: "Đã duyệt", color: "green" },
  REJECTED: { label: "Bị từ chối", color: "red" },
  CANCELLED: { label: "Đã hủy", color: "gray" },
};

export default function BookingManagementPage() {
  const [items, setItems] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  // ROOMS-FEATURE: BOOKING_MANAGEMENT - tìm và lọc toàn bộ lượt đặt.
  async function loadBookings(currentFilters = filters) {
    setError("");
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(currentFilters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });

    try {
      const query = params.toString();
      setItems(await apiFetch("/api/bookings/manage" + (query ? `?${query}` : "")));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings(EMPTY_FILTERS);
    apiFetch("/api/rooms").then(setRooms).catch((err) => setError(err.message));
  }, []);

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function handleSearch(event) {
    event.preventDefault();
    setMessage("");
    loadBookings(filters);
  }

  function handleReset() {
    setFilters(EMPTY_FILTERS);
    setMessage("");
    loadBookings(EMPTY_FILTERS);
  }

  // ROOMS-FEATURE: BOOKING_MANAGEMENT - quản lý hủy một lượt đặt.
  async function handleCancel(booking) {
    const reason = promptCancellationReason();
    if (reason === null) return;
    const confirmed = window.confirm(
      `Hủy lượt đặt phòng ${booking.roomCode} của ${booking.fullName} ngày ${formatDate(booking.bookingDate)}?\nLý do: ${reason}`
    );
    if (!confirmed) return;

    setError("");
    setMessage("");
    setCancellingId(booking.id);
    try {
      await apiFetch(`/api/bookings/${booking.id}/cancel`, {
        method: "PUT",
        body: JSON.stringify({ reason }),
      });
      setMessage("Đã hủy lượt đặt phòng.");
      await loadBookings(filters);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="container">
      <h1>Quản lý tất cả lượt đặt</h1>
      <p className="mb-4 text-sm text-gray-600">
        Tra cứu lượt đặt của mọi tài khoản theo thời gian, phòng, người đặt hoặc trạng thái.
      </p>

      {error && <p className="error mb-3">{error}</p>}
      {message && <p className="mb-3 rounded bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}

      <form onSubmit={handleSearch} className="mb-4 flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow-sm">
        <label className="flex flex-col gap-1 text-sm">
          Từ ngày
          <input type="date" name="from" value={filters.from} onChange={handleFilterChange} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Đến ngày
          <input type="date" name="to" value={filters.to} onChange={handleFilterChange} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Phòng
          <select name="roomId" value={filters.roomId} onChange={handleFilterChange}>
            <option value="">Tất cả phòng</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>{room.roomCode} - {room.name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Người đặt
          <input name="requester" value={filters.requester} onChange={handleFilterChange}
            placeholder="Tên hoặc tên đăng nhập" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Trạng thái
          <select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">Tất cả trạng thái</option>
            <option value="PENDING">Chờ duyệt</option>
            <option value="APPROVED">Đã duyệt</option>
            <option value="REJECTED">Bị từ chối</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>
        </label>
        <button type="submit" disabled={loading}>Lọc</button>
        <button type="button" onClick={handleReset} disabled={loading} className="!bg-gray-500 hover:!bg-gray-600">
          Xóa lọc
        </button>
      </form>

      <div className="mb-2 text-sm text-gray-600">
        {loading ? "Đang tải lượt đặt..." : `Tìm thấy ${items.length} lượt đặt`}
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table>
          <thead>
            <tr>
              <th>Phòng</th>
              <th>Người đặt</th>
              <th>Ngày</th>
              <th>Thời gian</th>
              <th>Mục đích</th>
              <th>Trạng thái</th>
              <th>Lý do hủy</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {!loading && items.length === 0 && (
              <tr><td colSpan={8}>Không tìm thấy lượt đặt phù hợp</td></tr>
            )}
            {items.map((booking) => {
              const status = STATUS_INFO[booking.status] || { label: booking.status, color: "gray" };
              const hasNotStarted = canCancelBooking(booking);
              const canCancel = booking.status === "PENDING" || booking.status === "APPROVED";
              return (
                <tr key={booking.id}>
                  <td>{booking.roomCode} - {booking.roomName}</td>
                  <td>{booking.fullName}<br /><span className="text-xs text-gray-500">{booking.username}</span></td>
                  <td>{formatDate(booking.bookingDate)}</td>
                  <td>{formatTime(booking.startTime)} - {formatTime(booking.endTime)}</td>
                  <td>{booking.purpose}</td>
                  <td><Badge color={status.color}>{status.label}</Badge></td>
                  <td>{booking.cancellationReason || "—"}</td>
                  <td>
                    {hasNotStarted ? (
                      <button className="!bg-accent hover:!bg-red-800" disabled={cancellingId === booking.id}
                        onClick={() => handleCancel(booking)}>
                        {cancellingId === booking.id ? "Đang hủy..." : "Hủy lượt đặt"}
                      </button>
                    ) : canCancel ? <span className="text-xs text-gray-500">Đã đến giờ bắt đầu</span> : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
