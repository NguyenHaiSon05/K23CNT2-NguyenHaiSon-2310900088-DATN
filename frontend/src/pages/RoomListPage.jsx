import { useEffect, useRef, useState } from "react";
import { apiFetch, getAuth } from "../api";

const EMPTY_FORM = {
  roomCode: "", name: "", capacity: 30, location: "", status: "ACTIVE",
  roomTypeId: "", equipmentIds: [],
};

const ROOM_STATUS = {
  ACTIVE: <span className="whitespace-nowrap rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">Đang hoạt động</span>,
  MAINTENANCE: <span className="whitespace-nowrap rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700">Bảo trì</span>,
};

export default function RoomListPage() {
  const [rooms, setRooms] = useState([]);
  const [types, setTypes] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const formRef = useRef(null);
  const [filter, setFilter] = useState({ minCapacity: "", roomTypeId: "", equipmentId: "" });
  const [keyword, setKeyword] = useState("");
  const auth = getAuth();
  const canManage = auth?.role === "ADMIN" || auth?.role === "ROOM_MANAGER";

  // ROOMS-FEATURE: ROOM_SEARCH - tải và lọc danh sách phòng.
  async function loadRooms(f = filter) {
    const params = new URLSearchParams();
    if (f.minCapacity) params.append("minCapacity", f.minCapacity);
    if (f.roomTypeId) params.append("roomTypeId", f.roomTypeId);
    if (f.equipmentId) params.append("equipmentId", f.equipmentId);
    const qs = params.toString();
    try {
      setRooms(await apiFetch("/api/rooms" + (qs ? "?" + qs : "")));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadRooms();
    apiFetch("/api/room-types").then(setTypes).catch(() => {});
    apiFetch("/api/equipment").then(setEquipments).catch(() => {});
  }, []);

  // ROOMS-FEATURE: ROOM_MANAGEMENT - mở form tạo phòng mới.
  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setError("");
  }

  function openEdit(room) {
    setEditingId(room.id);
    setForm({
      roomCode: room.roomCode,
      name: room.name,
      capacity: room.capacity,
      location: room.location || "",
      status: room.status,
      roomTypeId: room.roomType ? room.roomType.id : "",
      equipmentIds: (room.equipment || []).map((e) => e.id),
    });
    setError("");
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // ROOMS-FEATURE: ROOM_MANAGEMENT - tạo mới hoặc cập nhật phòng.
  async function handleSave(e) {
    e.preventDefault();
    setError("");
    const body = {
      ...form,
      capacity: Number(form.capacity),
      roomTypeId: form.roomTypeId === "" ? null : Number(form.roomTypeId),
    };
    try {
      if (editingId) {
        await apiFetch("/api/rooms/" + editingId, { method: "PUT", body: JSON.stringify(body) });
      } else {
        await apiFetch("/api/rooms", { method: "POST", body: JSON.stringify(body) });
      }
      setForm(null);
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  }

  // ROOMS-FEATURE: ROOM_MANAGEMENT - xóa phòng.
  async function handleDelete(room) {
    if (!window.confirm("Xóa phòng " + room.roomCode + "?")) return;
    try {
      await apiFetch("/api/rooms/" + room.id, { method: "DELETE" });
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  }

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  const visibleRooms = rooms.filter((room) => {
    const search = keyword.trim().toLocaleLowerCase("vi");
    return !search || `${room.roomCode || ""} ${room.name || ""} ${room.location || ""}`
      .toLocaleLowerCase("vi").includes(search);
  });

  function clearFilters() {
    const empty = { minCapacity: "", roomTypeId: "", equipmentId: "" };
    setFilter(empty);
    setKeyword("");
    loadRooms(empty);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand">ROOMS · TRA CỨU</p>
          <h1 className="!mb-1">Danh sách phòng</h1>
          <p className="text-sm text-slate-500">Tìm phòng theo mã, sức chứa, loại phòng và thiết bị.</p>
        </div>
        {canManage && !form && <button className="!rounded-lg !px-4 !py-2 !font-medium" onClick={openCreate}>+ Thêm phòng</button>}
      </div>

      {error && <p className="error">{error}</p>}

      {form && (
        <form ref={formRef} onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between border-b border-slate-100 pb-3">
            <div><h3 className="!mb-1">{editingId ? "Cập nhật phòng" : "Thêm phòng mới"}</h3><p className="text-sm text-slate-500">Nhập thông tin cơ bản và thiết bị được trang bị.</p></div>
            <button type="button" className="!bg-slate-100 !text-slate-700 hover:!bg-slate-200" onClick={() => setForm(null)}>Đóng</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-sm font-medium text-slate-700">Mã phòng<input className="w-full" placeholder="Ví dụ: TL-101" value={form.roomCode} onChange={(e) => setField("roomCode", e.target.value)} /></label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Tên phòng<input className="w-full" placeholder="Tên phòng" value={form.name} onChange={(e) => setField("name", e.target.value)} /></label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Sức chứa<input className="w-full" type="number" min="1" placeholder="Số chỗ" value={form.capacity} onChange={(e) => setField("capacity", e.target.value)} /></label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Vị trí<input className="w-full" placeholder="Tòa nhà / cơ sở" value={form.location} onChange={(e) => setField("location", e.target.value)} /></label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Loại phòng<select className="w-full" value={form.roomTypeId} onChange={(e) => setField("roomTypeId", e.target.value)}><option value="">-- Chọn loại phòng --</option>{types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Trạng thái<select className="w-full" value={form.status} onChange={(e) => setField("status", e.target.value)}><option value="ACTIVE">Đang hoạt động</option><option value="MAINTENANCE">Bảo trì</option></select></label>
          </div>
          <fieldset className="mt-4 rounded-lg border border-slate-200 px-3 pb-3 pt-2">
            <legend className="px-1 text-sm font-medium text-slate-700">Thiết bị</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {equipments.map((eq) => (
                <label key={eq.id} className="flex items-center gap-2 text-sm text-slate-700">
                  <input className="!h-4 !w-4 !p-0 accent-brand" type="checkbox" checked={form.equipmentIds.includes(eq.id)} onChange={(e) => setField("equipmentIds", e.target.checked ? [...form.equipmentIds, eq.id] : form.equipmentIds.filter((x) => x !== eq.id))} />
                  {eq.name}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4 flex justify-end gap-2"><button type="button" className="!bg-slate-100 !text-slate-700 hover:!bg-slate-200" onClick={() => setForm(null)}>Hủy</button><button type="submit" className="!rounded-lg !px-5 !font-medium">Lưu phòng</button></div>
        </form>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="text-base font-semibold text-slate-800">Tra cứu phòng</h2><p className="mt-0.5 text-xs text-slate-500">Kết hợp từ khóa với bộ lọc để thu hẹp danh sách.</p></div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-dark">{visibleRooms.length} phòng hiển thị</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.4fr)_minmax(150px,0.8fr)_minmax(170px,0.9fr)_minmax(170px,0.9fr)_auto_auto] xl:items-end">
          <label className="space-y-1 text-xs font-medium text-slate-600">Mã, tên hoặc vị trí<input className="w-full" type="search" placeholder="Ví dụ: TL-101" value={keyword} onChange={(e) => setKeyword(e.target.value)} /></label>
          <label className="space-y-1 text-xs font-medium text-slate-600">Sức chứa tối thiểu<input className="w-full" type="number" min="1" placeholder="Số chỗ" value={filter.minCapacity} onChange={(e) => setFilter({ ...filter, minCapacity: e.target.value })} /></label>
          <label className="space-y-1 text-xs font-medium text-slate-600">Loại phòng<select className="w-full" value={filter.roomTypeId} onChange={(e) => setFilter({ ...filter, roomTypeId: e.target.value })}><option value="">Mọi loại phòng</option>{types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          <label className="space-y-1 text-xs font-medium text-slate-600">Thiết bị<select className="w-full" value={filter.equipmentId} onChange={(e) => setFilter({ ...filter, equipmentId: e.target.value })}><option value="">Mọi thiết bị</option>{equipments.map((eq) => <option key={eq.id} value={eq.id}>{eq.name}</option>)}</select></label>
          <button className="!rounded-lg !px-4" onClick={() => loadRooms(filter)}>Lọc</button>
          <button className="!rounded-lg !bg-slate-100 !px-4 !text-slate-700 hover:!bg-slate-200" onClick={clearFilters}>Đặt lại</button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
          <div><h2 className="text-base font-semibold text-slate-800">Phòng học</h2><p className="mt-0.5 text-xs text-slate-500">Thông tin sức chứa, trang bị và trạng thái sử dụng.</p></div>
          <span className="text-xs text-slate-500">{visibleRooms.length === 0 ? "Chưa có dữ liệu phù hợp" : `Đang xem ${visibleRooms.length} phòng`}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="!rounded-none !shadow-none">
            <thead><tr className="h-10"><th className="whitespace-nowrap">Mã phòng</th><th>Tên phòng</th><th>Loại phòng</th><th>Thiết bị</th><th className="whitespace-nowrap">Sức chứa</th><th>Vị trí</th><th>Trạng thái</th>{canManage && <th className="whitespace-nowrap">Thao tác</th>}</tr></thead>
            <tbody>
              {visibleRooms.length === 0 && <tr><td colSpan={canManage ? 8 : 7} className="!py-12 text-center"><div className="font-medium text-slate-700">Không tìm thấy phòng phù hợp</div><div className="mt-1 text-xs text-slate-500">Thử đổi từ khóa hoặc đặt lại bộ lọc.</div></td></tr>}
              {visibleRooms.map((r, index) => (
                <tr key={r.id} className={`transition-colors hover:bg-blue-50/60 ${index % 2 ? "bg-slate-50/50" : "bg-white"}`}>
                  <td className="whitespace-nowrap"><span className="rounded bg-blue-50 px-2 py-1 font-semibold text-brand-dark">{r.roomCode}</span></td><td className="min-w-36 font-medium text-slate-800">{r.name}</td>
                  <td className="min-w-40 text-slate-600">{r.roomType ? r.roomType.name : "—"}</td>
                  <td className="min-w-56"><div className="flex flex-wrap gap-1">{(r.equipment || []).length ? r.equipment.map((e) => <span key={e.id} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{e.name}</span>) : <span className="text-slate-400">—</span>}</div></td>
                  <td className="whitespace-nowrap text-slate-700">{r.capacity} chỗ</td><td className="whitespace-nowrap text-slate-600">{r.location || "—"}</td><td>{ROOM_STATUS[r.status] || r.status}</td>
                  {canManage && <td className="whitespace-nowrap"><div className="flex gap-1.5"><button className="!rounded-md !bg-blue-50 !px-2.5 !py-1 !text-xs !font-medium !text-brand-dark hover:!bg-blue-100" onClick={() => openEdit(r)}>Sửa</button><button className="!rounded-md !bg-red-50 !px-2.5 !py-1 !text-xs !font-medium !text-red-700 hover:!bg-red-100" onClick={() => handleDelete(r)}>Xóa</button></div></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
