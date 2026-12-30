import { Fragment, useEffect, useState } from "react";
import { apiFetch } from "../api";
import { formatTime } from "../labels";
import CalendarLayout from "../components/CalendarLayout";

const DAY_NAMES = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
const HOURS = Array.from({ length: 14 }, (_, index) => index + 6);

function toIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function mondayOf(date) {
  const monday = new Date(date);
  const daysSinceMonday = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function shortDate(date) {
  return date.toLocaleDateString("vi-VN", { day: "2-digit", month: "short" });
}

// ROOMS-FEATURE: ROOM_CALENDAR - xem lịch đặt phòng theo tuần và khung giờ.
export default function CalendarPage() {
  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState("");
  const [monday, setMonday] = useState(mondayOf(new Date()));
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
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
    apiFetch(`/api/bookings/calendar?roomId=${roomId}&from=${toIso(days[0])}&to=${toIso(days[6])}`)
      .then((data) => { setItems(data); setError(""); })
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, monday]);

  function shiftWeek(amount) {
    const nextMonday = new Date(monday);
    nextMonday.setDate(nextMonday.getDate() + amount * 7);
    setMonday(nextMonday);
  }

  function findBooking(day, hour) {
    const date = toIso(day);
    return items.find((booking) => {
      if (booking.bookingDate !== date) return false;
      const startHour = Number(booking.startTime.slice(0, 2));
      const endHour = Number(booking.endTime.slice(0, 2)) + (booking.endTime.slice(3, 5) !== "00" ? 1 : 0);
      return hour >= startHour && hour < endHour;
    });
  }

  const periodLabel = `${shortDate(days[0])} – ${shortDate(days[6])} ${days[6].getFullYear()}`;

  return (
    <CalendarLayout
      view="week"
      rooms={rooms}
      roomId={roomId}
      onRoomChange={setRoomId}
      periodLabel={periodLabel}
      previousLabel="← Tuần trước"
      todayLabel="Tuần này"
      nextLabel="Tuần sau →"
      onPrevious={() => shiftWeek(-1)}
      onToday={() => setMonday(mondayOf(new Date()))}
      onNext={() => shiftWeek(1)}
      error={error}
    >
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <div className="grid min-w-[960px] gap-px bg-slate-200" style={{ gridTemplateColumns: "4.5rem repeat(7, minmax(0, 1fr))" }}>
            <div className="sticky left-0 z-10 flex items-center justify-center bg-slate-50 px-2 py-3 text-xs font-semibold uppercase text-slate-500">
              Giờ
            </div>
            {days.map((day, index) => {
              const isToday = toIso(day) === toIso(new Date());
              return (
                <div key={toIso(day)} className={`px-2 py-2.5 text-center ${isToday ? "bg-blue-100" : "bg-blue-50"}`}>
                  <div className="text-xs font-semibold uppercase tracking-wide text-brand-dark">{DAY_NAMES[index]}</div>
                  <div className={`mt-0.5 text-sm font-bold ${isToday ? "text-brand" : "text-slate-700"}`}>
                    {day.getDate()}/{day.getMonth() + 1}
                  </div>
                </div>
              );
            })}

            {HOURS.map((hour) => (
              <Fragment key={hour}>
                <div className="sticky left-0 z-10 flex min-h-14 items-start justify-center bg-slate-50 px-1 pt-2 text-xs font-semibold text-slate-500">
                  {String(hour).padStart(2, "0")}:00
                </div>
                {days.map((day) => {
                  const booking = findBooking(day, hour);
                  const startsInThisHour = booking && Number(booking.startTime.slice(0, 2)) === hour;
                  const approved = booking?.status === "APPROVED";

                  return (
                    <div key={`${toIso(day)}-${hour}`} className={`min-h-14 p-1 ${booking ? (approved ? "bg-emerald-50" : "bg-amber-50") : "bg-white"}`}>
                      {booking && startsInThisHour && (
                        <div
                          title={`${booking.fullName}: ${formatTime(booking.startTime)}–${formatTime(booking.endTime)}`}
                          className={`rounded-md px-2 py-1 text-[11px] leading-4 text-white shadow-sm ${approved ? "bg-emerald-600" : "bg-amber-500"}`}
                        >
                          <div className="font-semibold">{formatTime(booking.startTime)}–{formatTime(booking.endTime)}</div>
                          <div className="truncate">{booking.fullName}{approved ? "" : " · Chờ duyệt"}</div>
                        </div>
                      )}
                      {booking && !startsInThisHour && (
                        <span className={`block h-1.5 rounded-full ${approved ? "bg-emerald-300" : "bg-amber-300"}`} title={`Đang sử dụng: ${booking.fullName}`} />
                      )}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </section>
    </CalendarLayout>
  );
}
