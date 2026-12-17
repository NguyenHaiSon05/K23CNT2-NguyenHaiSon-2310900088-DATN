import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, getAuth } from "../api";

export default function BookingPage() {
  const [date, setDate] = useState("");
  const [start, setStart] = useState("07:00");
  const [end, setEnd] = useState("09:00");
  const [purpose, setPurpose] = useState("");
  const [rooms, setRooms] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const auth = getAuth();

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      setRooms(await apiFetch(`/api/rooms/available?date=${date}&start=${start}&end=${end}`));
    } catch (err) {
      setRooms(null);
      setError(err.message);
    }
  }

  async function handleBook(room) {
    setError("");
    setMessage("");
    try {
      const b = await apiFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          roomId: room.id, bookingDate: date, startTime: start, endTime: end, purpose,
        }),
      });
      setMessage(
        `Đặt phòng ${b.roomCode} thành công. Trạng thái: ` +
        (b.status === "PENDING" ? "chờ quản lý duyệt" : "đã được duyệt")
      );
      setRooms(await apiFetch(`/api/rooms/available?date=${date}&start=${start}&end=${end}`));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900 hover:underline">
          <span aria-hidden="true">←</span> Danh sách phòng
        </Link>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-sm text-slate-500">Xin chào, <span className="font-semibold text-slate-700">{auth?.fullName}</span></p>
            <h1 className="!mb-1 !text-2xl !font-bold !text-brand-dark">Tìm phòng trống và đặt phòng</h1>
            <p className="text-sm text-slate-500">Chọn ngày và khung giờ để xem các phòng đang khả dụng.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800">
            <span className="h-2 w-2 rounded-full bg-blue-600" /> Đặt phòng trực tuyến
          </span>
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-700" aria-hidden="true">⌕</span>
          <div>
            <h2 className="text-base font-semibold text-slate-800">Thông tin sử dụng phòng</h2>
            <p className="mt-1 text-sm text-slate-500">Nhập thời gian cần sử dụng. Mục đích đặt phòng không bắt buộc.</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="space-y-1.5 text-sm font-medium text-slate-700" htmlFor="booking-date">
              <span className="block">Ngày sử dụng</span>
              <input id="booking-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required
                className="w-full !rounded-lg !px-3 !py-2.5" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700" htmlFor="booking-start">
              <span className="block">Bắt đầu lúc</span>
              <input id="booking-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} required
                className="w-full !rounded-lg !px-3 !py-2.5" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700" htmlFor="booking-end">
              <span className="block">Kết thúc lúc</span>
              <input id="booking-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} required
                className="w-full !rounded-lg !px-3 !py-2.5" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700" htmlFor="booking-purpose">
              <span className="block">Mục đích <span className="font-normal text-slate-400">(không bắt buộc)</span></span>
              <input id="booking-purpose" type="text" placeholder="Ví dụ: họp nhóm" value={purpose}
                onChange={(e) => setPurpose(e.target.value)} className="w-full !rounded-lg !px-3 !py-2.5" />
            </label>
          </div>
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-slate-500">Hệ thống sẽ kiểm tra lịch đặt để tránh trùng khung giờ.</p>
            <button type="submit" className="inline-flex items-center justify-center gap-2 !rounded-lg !px-5 !py-2.5 !font-semibold shadow-sm">
              <span aria-hidden="true">⌕</span> Tìm phòng trống
            </button>
          </div>
        </form>
      </section>

      {error && <p className="error rounded-xl" role="alert">{error}</p>}
      {message && <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">{message}</p>}

      {rooms === null && !error && (
        <section className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-10 text-center sm:py-12">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-700" aria-hidden="true">⌑</div>
          <h2 className="text-base font-semibold text-slate-800">Bắt đầu tìm phòng phù hợp</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">Chọn ngày, giờ bắt đầu và giờ kết thúc ở phía trên, sau đó nhấn “Tìm phòng trống” để xem kết quả.</p>
        </section>
      )}

      {rooms !== null && (
        <section className="space-y-4" aria-live="polite">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">Kết quả tìm kiếm</h2>
              <p className="mt-1 text-sm text-slate-500">Ngày {date} · {start}–{end}</p>
            </div>
            <span className="text-sm font-medium text-slate-600">{rooms.length} phòng khả dụng</span>
          </div>

          {rooms.length === 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-sm text-amber-900">
              <p className="font-semibold">Chưa tìm thấy phòng trống trong khung giờ này.</p>
              <p className="mt-1 text-amber-800">Bạn có thể thử chọn khung giờ khác hoặc quay lại danh sách phòng để xem thông tin chi tiết.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {rooms.map((room) => (
                <article key={room.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{room.roomCode}</p>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900">{room.name}</h3>
                    </div>
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">Còn trống</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    <span><span className="font-medium text-slate-800">Sức chứa:</span> {room.capacity} chỗ</span>
                    <span><span className="font-medium text-slate-800">Vị trí:</span> {room.location || "Chưa cập nhật"}</span>
                  </div>
                  <button type="button" onClick={() => handleBook(room)} className="mt-5 w-full !rounded-lg !py-2.5 !font-semibold">
                    Đặt phòng này
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
