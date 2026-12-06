import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { apiFetch, getAuth, logout } from "../api";
import logo from "../assets/logo.png";
import { ROLE_TEXT } from "../labels";


export default function Layout() {
  const auth = getAuth();
  const navigate = useNavigate();
  const role = auth?.role;
  const canManage = role === "ADMIN" || role === "ROOM_MANAGER";
    const [unread, setUnread] = useState(0);

  useEffect(() => {
    function load() {
      apiFetch("/api/notifications/unread-count")
        .then((d) => setUnread(d.count))
        .catch(() => {});
    }
    load();
    const timer = setInterval(load, 20000);   
    return () => clearInterval(timer);
  }, []);

  const links = [
    { to: "/", label: "Phòng", show: true },
    { to: "/booking", label: "Đặt phòng", show: true },
    { to: "/my-bookings", label: "Lịch của tôi", show: true },
    { to: "/calendar", label: "Lịch tuần", show: true },
    { to: "/calendar-month", label: "Lịch tháng", show: true },
    { to: "/approvals", label: "Duyệt đặt phòng", show: canManage },
    { to: "/catalog", label: "Loại phòng & thiết bị", show: canManage },
    { to: "/stats", label: "Thống kê", show: canManage },
    { to: "/users", label: "Người dùng", show: role === "ADMIN" },
    { to: "/audit", label: "Nhật ký", show: role === "ADMIN" },
  ];

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen">
            <header className="bg-brand text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-2">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Đại học Nguyễn Trãi" className="h-11 w-11 rounded-full bg-white object-contain" />
            <span className="leading-tight">
              <span className="block text-lg font-bold">RoomS</span>
              <span className="block text-xs opacity-90">Quản lý sử dụng phòng</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-1">
            {links.filter((l) => l.show).map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === "/"}
                className={({ isActive }) =>
                  "rounded px-3 py-1 text-sm " +
                  (isActive ? "bg-brand-dark" : "hover:bg-brand-dark/70")}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
              <NavLink to="/notifications"
                className="relative rounded px-3 py-1 hover:bg-brand-dark/70">
                Thông báo
                {unread > 0 && (
                  <span className="ml-1 rounded-full bg-accent px-1.5 text-xs font-semibold">{unread}</span>
                )}
              </NavLink>
              <NavLink to="/account" className="underline-offset-2 hover:underline">
                {auth?.fullName} ({ROLE_TEXT[role] || role})
              </NavLink>
              <button onClick={handleLogout}
                className="!bg-white !text-brand hover:!bg-gray-100">
                Đăng xuất
              </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}