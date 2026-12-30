import { useEffect, useState } from "react";
import { apiFetch } from "../api";

const STATUS_TEXT = {
  PENDING: "Chờ duyệt", APPROVED: "Đã duyệt", REJECTED: "Bị từ chối", CANCELLED: "Đã hủy",
};

const STATUS_STYLE = {
  PENDING: { text: "text-amber-800", badge: "bg-amber-50", bar: "bg-amber-500" },
  APPROVED: { text: "text-emerald-800", badge: "bg-emerald-50", bar: "bg-emerald-500" },
  REJECTED: { text: "text-red-800", badge: "bg-red-50", bar: "bg-red-500" },
  CANCELLED: { text: "text-slate-700", badge: "bg-slate-100", bar: "bg-slate-400" },
};

// ROOMS-FEATURE: STATISTICS - màn hình số liệu thống kê.
export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/stats")
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const statusEntries = Object.entries(stats?.byStatus || {});
  const bookingTotal = Number(stats?.totalBookings || 0);
  const topRooms = stats?.topRooms || [];
  const maxTopRoomCount = Math.max(1, ...topRooms.map((room) => Number(room.count || 0)));

  return (
    <div className="space-y-5">
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand">ROOMS · TỔNG QUAN</p>
        <h1 className="!mb-1">Thống kê sử dụng phòng</h1>
        <p className="text-sm text-slate-500">Tổng hợp số phòng, lượt đặt và tình hình xử lý yêu cầu.</p>
      </header>

      {error && <p className="error">{error}</p>}

      {loading && <div className="rounded-xl border border-slate-200 bg-white px-5 py-8 text-sm text-slate-500 shadow-sm">Đang tải số liệu thống kê…</div>}

      {stats && (
        <>
          <section className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-xl border border-slate-200 border-l-4 border-l-brand bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Tổng số phòng</p>
              <div className="mt-2 flex items-end justify-between gap-3"><p className="text-4xl font-semibold tracking-tight text-brand-dark">{stats.totalRooms ?? 0}</p><p className="pb-1 text-xs text-slate-400">Phòng trong hệ thống</p></div>
            </article>
            <article className="rounded-xl border border-slate-200 border-l-4 border-l-sky-500 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Tổng lượt đặt</p>
              <div className="mt-2 flex items-end justify-between gap-3"><p className="text-4xl font-semibold tracking-tight text-brand-dark">{stats.totalBookings ?? 0}</p><p className="pb-1 text-xs text-slate-400">Tất cả trạng thái</p></div>
            </article>
          </section>

          <section className="grid items-start gap-5 xl:grid-cols-2">
            <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-base font-semibold text-slate-800">Lượt đặt theo trạng thái</h2><p className="mt-1 text-xs text-slate-500">Tỷ lệ được tính trên tổng số lượt đặt.</p></div>
              <div className="space-y-4 p-5">
                {statusEntries.length === 0 && <p className="py-5 text-center text-sm text-slate-500">Chưa có dữ liệu trạng thái.</p>}
                {statusEntries.map(([key, value]) => {
                  const count = Number(value || 0);
                  const percent = bookingTotal > 0 ? Math.round((count / bookingTotal) * 100) : 0;
                  const style = STATUS_STYLE[key] || { text: "text-slate-700", badge: "bg-slate-100", bar: "bg-brand" };
                  return (
                    <div key={key}>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <span className={`rounded-md px-2 py-1 text-xs font-medium ${style.badge} ${style.text}`}>{STATUS_TEXT[key] || key}</span>
                        <span className="text-sm font-semibold text-slate-800">{count}<span className="ml-1.5 text-xs font-normal text-slate-400">{percent}%</span></span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${style.bar}`} style={{ width: `${percent}%` }} /></div>
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"><div><h2 className="text-base font-semibold text-slate-800">Phòng được đặt nhiều nhất</h2><p className="mt-1 text-xs text-slate-500">Các phòng có số lượt đặt cao theo dữ liệu hiện tại.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-dark">{topRooms.length} phòng</span></div>
              <div className="divide-y divide-slate-100">
                {topRooms.length === 0 && <p className="px-5 py-10 text-center text-sm text-slate-500">Chưa có dữ liệu lượt đặt theo phòng.</p>}
                {topRooms.map((room, index) => {
                  const count = Number(room.count || 0);
                  const barWidth = Math.round((count / maxTopRoomCount) * 100);
                  return (
                    <div key={room.roomCode} className="px-5 py-3.5">
                      <div className="mb-2 flex items-center justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-500">{index + 1}</span><div className="min-w-0"><div className="truncate text-sm font-medium text-slate-800">{room.roomName}</div><div className="mt-0.5 text-xs text-slate-500">{room.roomCode}</div></div></div>
                        <span className="whitespace-nowrap text-sm font-semibold text-brand-dark">{count} lượt</span>
                      </div>
                      <div className="ml-10 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{ width: `${barWidth}%` }} /></div>
                    </div>
                  );
                })}
              </div>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
