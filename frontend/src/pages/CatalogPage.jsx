import { useEffect, useState } from "react";
import { apiFetch } from "../api";

export default function CatalogPage() {
  const [types, setTypes] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [typeForm, setTypeForm] = useState({ name: "", description: "" });
  const [typeEditId, setTypeEditId] = useState(null);
  const [eqName, setEqName] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      setTypes(await apiFetch("/api/room-types"));
      setEquipments(await apiFetch("/api/equipment"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  // ROOMS-FEATURE: ROOM_CATALOG - tạo hoặc cập nhật loại phòng.
  async function saveType(e) {
    e.preventDefault();
    setError("");
    try {
      if (typeEditId) {
        await apiFetch("/api/room-types/" + typeEditId, { method: "PUT", body: JSON.stringify(typeForm) });
      } else {
        await apiFetch("/api/room-types", { method: "POST", body: JSON.stringify(typeForm) });
      }
      setTypeForm({ name: "", description: "" });
      setTypeEditId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function editType(t) {
    setTypeEditId(t.id);
    setTypeForm({ name: t.name, description: t.description || "" });
  }

  async function deleteType(t) {
    if (!window.confirm("Xóa loại phòng \"" + t.name + "\"?")) return;
    setError("");
    try {
      await apiFetch("/api/room-types/" + t.id, { method: "DELETE" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  // ROOMS-FEATURE: ROOM_CATALOG - thêm thiết bị vào danh mục.
  async function addEquipment(e) {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/api/equipment", { method: "POST", body: JSON.stringify({ name: eqName }) });
      setEqName("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteEquipment(eq) {
    if (!window.confirm("Xóa thiết bị \"" + eq.name + "\"?")) return;
    setError("");
    try {
      await apiFetch("/api/equipment/" + eq.id, { method: "DELETE" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand">ROOMS · QUẢN TRỊ DANH MỤC</p>
        <h1 className="!mb-1">Loại phòng và thiết bị</h1>
        <p className="text-sm text-slate-500">Quản lý các lựa chọn dùng khi khai báo phòng học và phòng thực hành.</p>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="grid items-start gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div><h2 className="text-lg font-semibold text-slate-800">Loại phòng</h2><p className="mt-1 text-xs text-slate-500">Phân nhóm phòng theo mục đích sử dụng.</p></div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-dark">{types.length} loại</span>
          </div>

          <form onSubmit={saveType} className="border-b border-slate-100 bg-slate-50/70 p-4">
            <div className="grid gap-3 sm:grid-cols-[minmax(150px,0.9fr)_minmax(180px,1.4fr)_auto] sm:items-end">
              <label className="space-y-1 text-xs font-medium text-slate-600">Tên loại phòng<input className="w-full" required placeholder="Ví dụ: Phòng học lý thuyết" value={typeForm.name} onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })} /></label>
              <label className="space-y-1 text-xs font-medium text-slate-600">Mô tả<input className="w-full" placeholder="Mô tả ngắn (không bắt buộc)" value={typeForm.description} onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })} /></label>
              <div className="flex gap-2"><button className="!rounded-lg !px-4" type="submit">{typeEditId ? "Lưu thay đổi" : "+ Thêm loại"}</button>{typeEditId && <button className="!rounded-lg !bg-white !text-slate-700 ring-1 ring-slate-200 hover:!bg-slate-100" type="button" onClick={() => { setTypeEditId(null); setTypeForm({ name: "", description: "" }); }}>Hủy</button>}</div>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="!rounded-none !shadow-none">
              <thead><tr><th>Tên loại</th><th>Mô tả</th><th className="whitespace-nowrap">Thao tác</th></tr></thead>
              <tbody>
                {types.length === 0 && <tr><td colSpan={3} className="!py-10 text-center text-sm text-slate-500">Chưa có loại phòng. Thêm loại đầu tiên ở biểu mẫu phía trên.</td></tr>}
                {types.map((t, index) => (
                  <tr key={t.id} className={`transition-colors hover:bg-blue-50/60 ${index % 2 ? "bg-slate-50/50" : "bg-white"}`}>
                    <td className="min-w-40 font-medium text-slate-800">{t.name}</td><td className="min-w-48 text-sm text-slate-600">{t.description || "Chưa có mô tả"}</td>
                    <td className="whitespace-nowrap"><div className="flex gap-1.5"><button className="!rounded-md !bg-blue-50 !px-2.5 !py-1 !text-xs !font-medium !text-brand-dark hover:!bg-blue-100" onClick={() => editType(t)}>Sửa</button><button className="!rounded-md !bg-red-50 !px-2.5 !py-1 !text-xs !font-medium !text-red-700 hover:!bg-red-100" onClick={() => deleteType(t)}>Xóa</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div><h2 className="text-lg font-semibold text-slate-800">Thiết bị</h2><p className="mt-1 text-xs text-slate-500">Các thiết bị có thể gắn với phòng.</p></div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-dark">{equipments.length} thiết bị</span>
          </div>

          <form onSubmit={addEquipment} className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 p-4 sm:flex-nowrap">
            <label className="min-w-0 flex-1 space-y-1 text-xs font-medium text-slate-600">Tên thiết bị<input className="w-full" required placeholder="Ví dụ: Máy chiếu" value={eqName} onChange={(e) => setEqName(e.target.value)} /></label>
            <button className="self-end !rounded-lg !px-4" type="submit">+ Thêm thiết bị</button>
          </form>

          <div className="divide-y divide-slate-100">
            {equipments.length === 0 && <p className="px-5 py-10 text-center text-sm text-slate-500">Chưa có thiết bị. Thêm thiết bị đầu tiên ở biểu mẫu phía trên.</p>}
            {equipments.map((eq, index) => (
              <div key={eq.id} className={`flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-blue-50/60 ${index % 2 ? "bg-slate-50/50" : "bg-white"}`}>
                <div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-semibold text-brand-dark">{String(index + 1).padStart(2, "0")}</span><span className="truncate text-sm font-medium text-slate-800">{eq.name}</span></div>
                <button className="!rounded-md !bg-red-50 !px-2.5 !py-1 !text-xs !font-medium !text-red-700 hover:!bg-red-100" onClick={() => deleteEquipment(eq)}>Xóa</button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
