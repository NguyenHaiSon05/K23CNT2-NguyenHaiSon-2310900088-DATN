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
    <div>
      <h1>Danh mục loại phòng và thiết bị</h1>
      {error && <p className="error">{error}</p>}

      <div className="grid gap-6 md:grid-cols-2">
        <section>
          <h3>Loại phòng</h3>
          <form onSubmit={saveType} className="mb-3 flex flex-wrap gap-2">
            <input placeholder="Tên loại phòng" value={typeForm.name}
              onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })} />
            <input placeholder="Mô tả" value={typeForm.description}
              onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })} />
            <button type="submit">{typeEditId ? "Cập nhật" : "Thêm"}</button>
            {typeEditId && (
              <button type="button" onClick={() => { setTypeEditId(null); setTypeForm({ name: "", description: "" }); }}>
                Hủy
              </button>
            )}
          </form>
          <table>
            <thead><tr><th>Tên</th><th>Mô tả</th><th></th></tr></thead>
            <tbody>
              {types.length === 0 && <tr><td colSpan={3}>Chưa có loại phòng</td></tr>}
              {types.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td><td>{t.description}</td>
                  <td className="whitespace-nowrap">
                    <button onClick={() => editType(t)}>Sửa</button>{" "}
                    <button className="!bg-accent" onClick={() => deleteType(t)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h3>Thiết bị</h3>
          <form onSubmit={addEquipment} className="mb-3 flex gap-2">
            <input placeholder="Tên thiết bị" value={eqName} onChange={(e) => setEqName(e.target.value)} />
            <button type="submit">Thêm</button>
          </form>
          <table>
            <thead><tr><th>Tên thiết bị</th><th></th></tr></thead>
            <tbody>
              {equipments.length === 0 && <tr><td colSpan={2}>Chưa có thiết bị</td></tr>}
              {equipments.map((eq) => (
                <tr key={eq.id}>
                  <td>{eq.name}</td>
                  <td><button className="!bg-accent" onClick={() => deleteEquipment(eq)}>Xóa</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}