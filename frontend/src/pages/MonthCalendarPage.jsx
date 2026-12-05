import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { formatTime } from "../labels";

const DAY_NAMES = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

function toIso(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function MonthCalendarPage() {
  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState("");
  const [month, setMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  // Lưới bắt đầu từ thứ Hai của tuần chứa ngày mùng 1, đủ 6 hàng x 7 cột
  const gridStart = new Date(month);
  gridStart.setDate(1 - ((month.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return d;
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

  function shiftMonth(n) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  }

  return (
    <div>
      <h1>Lịch tháng của phòng</h1>
      {error && <p className="error">{error}</p>}

      <p className="mb-3 flex flex-wrap items-center gap-2">
        <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
          {rooms.map((r) => <option key={r.id} value={r.id}>{r.roomCode} - {r.name}</option>)}
        </select>
        <button onClick={() => shiftMonth(-1)}>← Tháng trước</button>
        <b>Tháng {month.getMonth() + 1}/{month.getFullYear()}</b>
        <button onClick={() => shiftMonth(1)}>Tháng sau →</button>
        <button onClick={() => { const n = new Date(); setMonth(new Date(n.getFullYear(), n.getMonth(), 1)); }}>
          Tháng này
        </button>
      </p>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg bg-gray-200 text-sm">
        {DAY_NAMES.map((n) => (
          <div key={n} className="bg-blue-50 px-2 py-1 text-center font-semibold text-brand-dark">{n}</div>
        ))}
        {cells.map((d) => {
          const iso = toIso(d);
          const inMonth = d.getMonth() === month.getMonth();
          const dayItems = items.filter((b) => b.bookingDate === iso);
          return (
            <div key={iso} className={"min-h-24 p-1 " + (inMonth ? "bg-white" : "bg-gray-50 text-gray-400")}>
              <div className="text-right text-xs">{d.getDate()}</div>
              {dayItems.map((b) => (
                <div key={b.id}
                  className={"mt-1 rounded px-1 py-0.5 text-xs text-white " +
                    (b.status === "APPROVED" ? "bg-green-600" : "bg-yellow-500")}>
                  {formatTime(b.startTime)}-{formatTime(b.endTime)} {b.fullName}
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs">Xanh: đã duyệt. Vàng: chờ duyệt.</p>
    </div>
  );
}