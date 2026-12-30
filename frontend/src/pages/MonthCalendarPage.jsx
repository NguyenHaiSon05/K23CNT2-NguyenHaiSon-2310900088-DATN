import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { formatTime } from "../labels";
import CalendarLayout from "../components/CalendarLayout";

const DAY_NAMES = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

function toIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// ROOMS-FEATURE: ROOM_CALENDAR - xem tổng quan lịch đặt phòng theo tháng.
export default function MonthCalendarPage() {
  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState("");
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const gridStart = new Date(month);
  gridStart.setDate(1 - ((month.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return date;
  });

  useEffect(() => {
    apiFetch("/api/rooms")
      .then((list) => {
        setRooms(list);
        if (list.length > 0) setRoomId(String(list[0].id));
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!roomId) return;
    apiFetch(`/api/bookings/calendar?roomId=${roomId}&from=${toIso(cells[0])}&to=${toIso(cells[41])}`)
      .then((data) => { setItems(data); setError(""); })
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, month]);

  function shiftMonth(amount) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1));
  }

  const periodLabel = `Tháng ${month.getMonth() + 1}/${month.getFullYear()}`;
  const today = toIso(new Date());

  return (
    <CalendarLayout
      view="month"
      rooms={rooms}
      roomId={roomId}
      onRoomChange={setRoomId}
      periodLabel={periodLabel}
      previousLabel="← Tháng trước"
      todayLabel="Tháng này"
      nextLabel="Tháng sau →"
      onPrevious={() => shiftMonth(-1)}
      onToday={() => {
        const now = new Date();
        setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
      }}
      onNext={() => shiftMonth(1)}
      error={error}
    >
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <div className="grid min-w-[760px] grid-cols-7 gap-px bg-slate-200">
            {DAY_NAMES.map((day) => (
              <div key={day} className="bg-blue-50 px-2 py-3 text-center text-xs font-semibold uppercase tracking-wide text-brand-dark sm:text-sm">
                {day}
              </div>
            ))}
            {cells.map((date) => {
              const iso = toIso(date);
              const inMonth = date.getMonth() === month.getMonth();
              const isToday = iso === today;
              const dayItems = items
                .filter((booking) => booking.bookingDate === iso)
                .sort((a, b) => a.startTime.localeCompare(b.startTime));

              return (
                <div
                  key={iso}
                  className={`min-h-28 p-1.5 sm:min-h-32 sm:p-2 ${inMonth ? "bg-white" : "bg-slate-50"}`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-xs font-semibold ${isToday ? "bg-brand text-white" : inMonth ? "text-slate-700" : "text-slate-400"}`}>
                      {date.getDate()}
                    </span>
                    {dayItems.length > 0 && (
                      <span className="text-[10px] font-medium text-slate-400">{dayItems.length} lượt</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    {dayItems.slice(0, 3).map((booking) => {
                      const approved = booking.status === "APPROVED";
                      return (
                        <div
                          key={booking.id}
                          title={`${booking.fullName}: ${formatTime(booking.startTime)}–${formatTime(booking.endTime)}`}
                          className={`rounded-md border px-1.5 py-1 text-[10px] leading-4 sm:px-2 sm:text-xs ${approved ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}
                        >
                          <span className="font-semibold">{formatTime(booking.startTime)}–{formatTime(booking.endTime)}</span>
                          <span className="block truncate">{booking.fullName}</span>
                        </div>
                      );
                    })}
                    {dayItems.length > 3 && (
                      <p className="px-1 text-[10px] font-semibold text-brand-dark">+{dayItems.length - 3} lượt khác</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </CalendarLayout>
  );
}
