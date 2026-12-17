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
  const auth = getAuth();
  const canManage = auth?.role === "ADMIN" || auth?.role === "ROOM_MANAGER";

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

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="!mb-0">Danh sách phòng</h1>
        {canManage && !form && <button onClick={openCreate}>+ Thêm phòng</button>}
      </div>

      {error && <p className="error">{error}</p>}

      {form && (
        <form ref={formRef} onSubmit={handleSave} style={{ border: "1px solid #ccc", padding: 12, marginBottom: 16 }}>
          <h3>{editingId ? "Sửa phòng" : "Thêm phòng"}</h3>
          <p><input placeholder="Mã phòng" value={form.roomCode}
            onChange={(e) => setField("roomCode", e.target.value)} /></p>
          <p><input placeholder="Tên phòng" value={form.name}
            onChange={(e) => setField("name", e.target.value)} /></p>
          <p><input type="number" placeholder="Sức chứa" value={form.capacity}
            onChange={(e) => setField("capacity", e.target.value)} /></p>
          <p><input placeholder="Vị trí" value={form.location}
            onChange={(e) => setField("location", e.target.value)} /></p>
          <p>
            <select value={form.roomTypeId} onChange={(e) => setField("roomTypeId", e.target.value)}>
              <option value="">-- Loại phòng --</option>
              {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>{" "}
            <select value={form.status} onChange={(e) => setField("status", e.target.value)}>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="MAINTENANCE">Bảo trì</option>
            </select>
          </p>
          <p>
            Thiết bị:{" "}
            {equipments.map((eq) => (
              <label key={eq.id} style={{ marginRight: 10 }}>
                <input type="checkbox"
                  checked={form.equipmentIds.includes(eq.id)}
                  onChange={(e) => setField("equipmentIds", e.target.checked
                    ? [...form.equipmentIds, eq.id]
                    : form.equipmentIds.filter((x) => x !== eq.id))} />
                {" "}{eq.name}
              </label>
            ))}
          </p>
          <button type="submit">Lưu</button>{" "}
          <button type="button" onClick={() => setForm(null)}>Hủy</button>
        </form>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-white p-3 shadow-sm">
        <span className="text-sm font-medium">Lọc:</span>
        <input type="number" min="1" placeholder="Sức chứa tối thiểu" value={filter.minCapacity}
          onChange={(e) => setFilter({ ...filter, minCapacity: e.target.value })} className="w-44" />
        <select value={filter.roomTypeId}
          onChange={(e) => setFilter({ ...filter, roomTypeId: e.target.value })}>
          <option value="">Mọi loại phòng</option>
          {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select value={filter.equipmentId}
          onChange={(e) => setFilter({ ...filter, equipmentId: e.target.value })}>
          <option value="">Mọi thiết bị</option>
          {equipments.map((eq) => <option key={eq.id} value={eq.id}>{eq.name}</option>)}
        </select>
        <button onClick={() => loadRooms(filter)}>Lọc</button>
        <button onClick={() => {
          const empty = { minCapacity: "", roomTypeId: "", equipmentId: "" };
          setFilter(empty);
          loadRooms(empty);
        }}>Xóa lọc</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Mã phòng</th><th>Tên phòng</th><th>Loại</th><th>Thiết bị</th><th>Sức chứa</th>
            <th>Vị trí</th><th>Trạng thái</th>{canManage && <th>Thao tác</th>}
          </tr>
        </thead>
        <tbody>
          {rooms.length === 0 && <tr><td colSpan={8}>Không có phòng phù hợp</td></tr>}
          {rooms.map((r) => (
            <tr key={r.id}>
              <td>{r.roomCode}</td><td>{r.name}</td>
              <td>{r.roomType ? r.roomType.name : ""}</td>
              <td>{(r.equipment || []).map((e) => e.name).join(", ")}</td>
              <td>{r.capacity}</td>
              <td className="whitespace-nowrap">{r.location}</td>
              <td>{ROOM_STATUS[r.status] || r.status}</td>
              {canManage && (
                <td className="whitespace-nowrap">
                  <button onClick={() => openEdit(r)}>Sửa</button>{" "}
                  <button className="!bg-accent hover:!bg-red-800" onClick={() => handleDelete(r)}>Xóa</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
