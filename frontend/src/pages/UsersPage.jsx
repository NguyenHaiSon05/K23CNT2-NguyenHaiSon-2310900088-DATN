import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, getAuth, logout } from "../api";
import { Badge, ROLE_TEXT } from "../labels";

const ROLES = ["STUDENT", "LECTURER", "ROOM_MANAGER", "ADMIN"];
const EMPTY = { username: "", fullName: "", email: "", role: "STUDENT", password: "" };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try {
      setUsers(await apiFetch("/api/users"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY });
    setError(""); setMessage("");
  }

  function openEdit(u) {
    setEditingId(u.id);
    setForm({ username: u.username, fullName: u.fullName, email: u.email, role: u.role, password: "" });
    setError(""); setMessage("");
  }

  // ROOMS-FEATURE: USER_MANAGEMENT - tạo hoặc sửa thông tin tài khoản.
  async function handleSave(e) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      if (editingId) {
        const targetUser = users.find((user) => user.id === editingId);
        const currentAuth = getAuth();
        const editingCurrentUser = currentAuth?.username === targetUser?.username;
        const updatedUser = await apiFetch("/api/users/" + editingId, {
          method: "PUT",
          body: JSON.stringify(form),
        });

        if (editingCurrentUser && updatedUser.username !== currentAuth.username) {
          logout();
          window.alert("Tên đăng nhập đã được đổi. Vui lòng đăng nhập lại bằng tên mới.");
          window.location.href = "/login";
          return;
        }
      } else {
        await apiFetch("/api/users", { method: "POST", body: JSON.stringify(form) });
      }
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  // ROOMS-FEATURE: USER_MANAGEMENT - khóa hoặc mở khóa tài khoản.
  async function toggle(u) {
    setError(""); setMessage("");
    try {
      await apiFetch(`/api/users/${u.id}/toggle-active`, { method: "PUT" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  // ROOMS-FEATURE: USER_MANAGEMENT - quản trị viên đặt lại mật khẩu.
  async function resetPw(u) {
    if (!window.confirm("Đặt lại mật khẩu của " + u.username + " về 123456?")) return;
    setError(""); setMessage("");
    try {
      const res = await apiFetch(`/api/users/${u.id}/reset-password`, { method: "PUT" });
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 1000 }}>
      <p><Link to="/">← Danh sách phòng</Link></p>
      <h1>Quản lý người dùng</h1>
      {error && <p className="error">{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      {!form && <p><button onClick={openCreate}>+ Thêm người dùng</button></p>}

      {form && (
        <form onSubmit={handleSave} style={{ border: "1px solid #ccc", padding: 12, marginBottom: 16 }}>
          <h3>{editingId ? "Sửa người dùng" : "Thêm người dùng"}</h3>
          <p><input placeholder="Tên đăng nhập" value={form.username} required maxLength={50}
            onChange={(e) => setField("username", e.target.value)} /></p>
          {editingId && <small>Người dùng cần đăng nhập lại sau khi đổi tên đăng nhập.</small>}
          <p><input placeholder="Họ tên" value={form.fullName}
            onChange={(e) => setField("fullName", e.target.value)} /></p>
          <p><input placeholder="Email" value={form.email}
            onChange={(e) => setField("email", e.target.value)} /></p>
          <p>
            <select value={form.role} onChange={(e) => setField("role", e.target.value)}>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_TEXT[r]}</option>)}
            </select>
          </p>
          {!editingId && (
            <p><input type="password" placeholder="Mật khẩu (từ 6 ký tự)" value={form.password}
              onChange={(e) => setField("password", e.target.value)} /></p>
          )}
          <button type="submit">Lưu</button>{" "}
          <button type="button" onClick={() => setForm(null)}>Hủy</button>
        </form>
      )}

      <table>
        <thead>
          <tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.username}</td><td>{u.fullName}</td><td>{u.email}</td><td>{ROLE_TEXT[u.role] || u.role}</td>
              <td>{u.active ? <Badge color="green">Hoạt động</Badge> : <Badge color="red">Đã khóa</Badge>}</td>
              <td>
                <button onClick={() => openEdit(u)}>Sửa</button>{" "}
                <button onClick={() => toggle(u)}>{u.active ? "Khóa" : "Mở khóa"}</button>{" "}
                <button onClick={() => resetPw(u)}>Đặt lại MK</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
