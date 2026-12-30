import { Link } from "react-router-dom";

// ROOMS-FEATURE: ROOM_CALENDAR - khung dùng chung và chuyển đổi chế độ xem lịch.
export default function CalendarLayout({
  view,
  rooms,
  roomId,
  onRoomChange,
  periodLabel,
  previousLabel,
  todayLabel,
  nextLabel,
  onPrevious,
  onToday,
  onNext,
  error,
  children,
}) {
  const tabClass = (active) =>
    "rounded-md px-4 py-2 text-sm font-semibold transition-colors " +
    (active
      ? "bg-brand text-white shadow-sm"
      : "text-slate-600 hover:bg-white hover:text-brand-dark");

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-white to-blue-50 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">RoomS · Quản lý sử dụng phòng</p>
          <h1 className="!mb-1 mt-1">Lịch phòng</h1>
          <p className="text-sm text-slate-600">Theo dõi các lượt đặt theo tuần hoặc xem tổng quan cả tháng.</p>
        </div>
        <div className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-100 p-1" aria-label="Chọn cách xem lịch">
          <Link to="/calendar" aria-current={view === "week" ? "page" : undefined} className={tabClass(view === "week")}>
            Tuần
          </Link>
          <Link to="/calendar-month" aria-current={view === "month" ? "page" : undefined} className={tabClass(view === "month")}>
            Tháng
          </Link>
        </div>
      </section>

      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <label className="flex w-full flex-col gap-1.5 text-sm font-medium text-slate-700 lg:max-w-sm">
          Phòng đang xem
          <select
            value={roomId}
            onChange={(event) => onRoomChange(event.target.value)}
            disabled={rooms.length === 0}
            className="w-full !rounded-lg !py-2.5"
          >
            {rooms.length === 0 && <option value="">Chưa có phòng để hiển thị</option>}
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>{room.roomCode} - {room.name}</option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onPrevious} className="!rounded-lg !px-3 !py-2">{previousLabel}</button>
          <span className="min-w-36 text-center text-sm font-bold text-slate-800">{periodLabel}</span>
          <button type="button" onClick={onNext} className="!rounded-lg !px-3 !py-2">{nextLabel}</button>
          <button type="button" onClick={onToday} className="!rounded-lg !border !border-blue-200 !bg-blue-50 !px-3 !py-2 !text-brand-dark hover:!bg-blue-100">
            {todayLabel}
          </button>
        </div>
      </section>

      {children}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <span className="font-semibold text-slate-700">Trạng thái lượt đặt:</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />Đã duyệt</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Chờ duyệt</span>
      </div>
    </div>
  );
}
