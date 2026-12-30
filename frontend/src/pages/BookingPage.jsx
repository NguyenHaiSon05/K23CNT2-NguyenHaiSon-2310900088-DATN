import { useState } from "react";
import { apiFetch, getAuth } from "../api";
import { formatDate, formatTime } from "../labels";

function toLocalDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function SearchIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="shrink-0">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.2 4.2" strokeLinecap="round" />
    </svg>
  );
}

function RoomIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="shrink-0">
      <path d="M3 20V7.5a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 21 7.5V20M3 14h18M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 20v-3m10 3v-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function BookingPage() {
  const [date, setDate] = useState(() => toLocalDateInput(new Date()));
  const [start, setStart] = useState("07:00");
  const [end, setEnd] = useState("09:00");
  const [purpose, setPurpose] = useState("");
  const [rooms, setRooms] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [bookingRoomId, setBookingRoomId] = useState(null);
  const auth = getAuth();

  function updateDate(nextDate) {
    setDate(nextDate);
    setRooms(null);
    setError("");
    setMessage("");
  }

  function moveDate(offset) {
    const current = date ? new Date(date + "T00:00:00") : new Date();
    current.setDate(current.getDate() + offset);
    const nextDate = toLocalDateInput(current);
    if (nextDate < toLocalDateInput(new Date())) return;
    updateDate(nextDate);
  }

  // ROOMS-FEATURE: ROOM_SEARCH - tìm phòng còn trống theo ngày và giờ.
  async function handleSearch(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (end <= start) {
      setError("Giờ kết thúc phải sau giờ bắt đầu.");
      setRooms(null);
      return;
    }
    setIsSearching(true);
    try {
      const result = await apiFetch("/api/rooms/available?date=" + date + "&start=" + start + "&end=" + end);
      setRooms(result);
    } catch (err) {
      setRooms(null);
      setError(err.message);
    } finally {
      setIsSearching(false);
    }
  }

  // ROOMS-FEATURE: BOOKING_CREATE - gửi yêu cầu đặt phòng đã chọn.
  async function handleBook(room) {
    setError("");
    setMessage("");
    setBookingRoomId(room.id);
    try {
      const booking = await apiFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          roomId: room.id,
          bookingDate: date,
          startTime: start,
          endTime: end,
          purpose,
        }),
      });
      setMessage(
        "Đã gửi yêu cầu đặt phòng " + booking.roomCode + ". Trạng thái: " +
        (booking.status === "PENDING" ? "chờ quản lý duyệt" : "đã được duyệt")
      );
      setRooms(await apiFetch("/api/rooms/available?date=" + date + "&start=" + start + "&end=" + end));
    } catch (err) {
      setError(err.message);
    } finally {
      setBookingRoomId(null);
    }
  }

  const timeSummary = start && end ? formatTime(start) + " – " + formatTime(end) : "";

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand">RoomS · Đặt phòng</p>
          <h1 className="!mb-1 !text-2xl !font-semibold !text-brand-dark">Tìm phòng phù hợp</h1>
          <p className="text-sm text-slate-600">Chọn ngày và khung giờ sử dụng để xem phòng còn khả dụng.</p>
        </div>
        {auth?.fullName && (
          <p className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
            Người đặt <span className="ml-1 font-semibold text-slate-800">{auth.fullName}</span>
          </p>
        )}
      </header>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSearch} className="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="!mb-0 text-base font-semibold text-slate-900">Thông tin sử dụng phòng</h2>
              <p className="mt-1 text-xs text-slate-500">Mục đích đặt phòng không bắt buộc.</p>
            </div>
          </div>

          <div className="booking-search-grid">
            <div className="min-w-0">
              <label htmlFor="booking-date" className="mb-1.5 block text-sm font-medium text-slate-700">Ngày sử dụng</label>
              <div className="flex h-10 overflow-hidden rounded-md border border-slate-300 bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-blue-100">
                <button type="button" onClick={() => moveDate(-1)} disabled={date <= toLocalDateInput(new Date())} aria-label="Ngày trước" className="!h-full !rounded-none !border-r !border-slate-200 !px-3 !py-0 disabled:cursor-not-allowed disabled:opacity-40" style={{ backgroundColor: "#f8fafc", color: "#475569" }}>‹</button>
                <input id="booking-date" type="date" min={toLocalDateInput(new Date())} value={date} onChange={(event) => updateDate(event.target.value)} required className="!h-full !min-w-0 !flex-1 !rounded-none !border-0 !px-2 !py-0 !text-sm !shadow-none focus:!ring-0" />
                <button type="button" onClick={() => moveDate(1)} aria-label="Ngày sau" className="!h-full !rounded-none !border-l !border-slate-200 !px-3 !py-0" style={{ backgroundColor: "#f8fafc", color: "#475569" }}>›</button>
                <button type="button" onClick={() => updateDate(toLocalDateInput(new Date()))} className="!h-full !rounded-none !border-l !border-slate-200 !px-3 !py-0 !text-xs !font-semibold" style={{ backgroundColor: "#f8fafc", color: "#1e5bb8" }}>Hôm nay</button>
              </div>
            </div>

            <label className="min-w-0 text-sm font-medium text-slate-700" htmlFor="booking-start">
              <span className="mb-1.5 block">Bắt đầu lúc</span>
              <input id="booking-start" type="time" value={start} onChange={(event) => { setStart(event.target.value); setRooms(null); }} required className="!h-10 !w-full !rounded-md !px-3 !py-2 !text-sm" />
            </label>

            <label className="min-w-0 text-sm font-medium text-slate-700" htmlFor="booking-end">
              <span className="mb-1.5 block">Kết thúc lúc</span>
              <input id="booking-end" type="time" min={start} value={end} onChange={(event) => { setEnd(event.target.value); setRooms(null); }} required className="!h-10 !w-full !rounded-md !px-3 !py-2 !text-sm" />
            </label>

            <label className="min-w-0 text-sm font-medium text-slate-700" htmlFor="booking-purpose">
              <span className="mb-1.5 block">Mục đích <span className="font-normal text-slate-400">(không bắt buộc)</span></span>
              <input id="booking-purpose" type="text" placeholder="Ví dụ: Họp nhóm, học bù" value={purpose} onChange={(event) => setPurpose(event.target.value)} className="!h-10 !w-full !rounded-md !px-3 !py-2 !text-sm" />
            </label>

            <button type="submit" disabled={isSearching || bookingRoomId !== null} className="booking-search-submit inline-flex !h-10 items-center justify-center gap-2 whitespace-nowrap !rounded-md !px-5 !py-2 !font-semibold disabled:cursor-wait disabled:opacity-70">
              <SearchIcon size={16} />
              {isSearching ? "Đang tìm..." : "Tìm phòng"}
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500">RoomS kiểm tra trạng thái hoạt động và lịch đặt trước khi hiển thị phòng phù hợp.</p>
        </form>
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {message && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">{message}</p>}

      {rooms === null && !error && (
        <section className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-600 shadow-sm">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-brand"><RoomIcon /></span>
          <div>
            <h2 className="!mb-0 text-sm font-semibold text-slate-800">Sẵn sàng tìm phòng</h2>
            <p className="mt-0.5 text-sm">Đang chọn {formatDate(date)} · {timeSummary}. Nhấn <span className="font-medium text-brand">Tìm phòng</span> để xem phòng còn trống.</p>
          </div>
        </section>
      )}

      {rooms !== null && (
        <section className="space-y-3" aria-live="polite">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h2 className="!mb-0 text-lg font-semibold text-slate-900">Phòng còn trống</h2>
              <p className="mt-1 text-sm text-slate-500">{formatDate(date)} · {timeSummary}</p>
            </div>
            <p className="text-sm font-medium text-slate-600">{rooms.length} phòng phù hợp</p>
          </div>

          {rooms.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
              <h3 className="!mb-1 text-sm font-semibold text-amber-950">Không có phòng trống trong khung giờ này</h3>
              <p className="text-sm text-amber-900/80">Thử đổi ngày hoặc thời gian rồi tìm lại.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {rooms.map((room) => (
                <article key={room.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-brand-dark"><RoomIcon /></span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-brand">{room.roomCode}</p>
                        <h3 className="!mb-0 mt-0.5 truncate text-base font-semibold text-slate-900">{room.name}</h3>
                        <p className="mt-0.5 text-xs text-slate-500">{room.location || "Chưa cập nhật vị trí"}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Còn trống</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-slate-100 pt-3 text-sm">
                    <p><span className="text-slate-500">Sức chứa:</span> <span className="font-medium text-slate-800">{room.capacity} chỗ</span></p>
                    <p><span className="text-slate-500">Loại:</span> <span className="font-medium text-slate-800">{room.roomType?.name || "Chưa phân loại"}</span></p>
                  </div>
                  {room.equipment?.length > 0 && (
                    <p className="mt-2 line-clamp-2 text-xs text-slate-600"><span className="font-medium text-slate-700">Thiết bị: </span>{room.equipment.map((equipment) => equipment.name).join(", ")}</p>
                  )}
                  <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">{formatDate(date)} · {timeSummary}</p>
                    <button type="button" onClick={() => handleBook(room)} disabled={bookingRoomId !== null || isSearching} className="!rounded-md !px-3 !py-2 !font-semibold disabled:cursor-wait disabled:opacity-70">
                      {bookingRoomId === room.id ? "Đang gửi..." : "Đặt phòng"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
