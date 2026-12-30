import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { apiFetch, getAuth, logout } from "../api";
import logo from "../assets/logo.png";
import { ROLE_TEXT } from "../labels";

export default function Layout() {
  const auth = getAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const role = auth?.role;
  const canManage = role === "ADMIN" || role === "ROOM_MANAGER";
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    // ROOMS-FEATURE: NOTIFICATIONS - cập nhật số thông báo chưa đọc trên thanh đầu trang.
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
    { to: "/booking-management", label: "Tất cả lượt đặt", show: canManage },
    { to: "/my-bookings", label: "Lịch của tôi", show: true },
    { to: "/calendar", label: "Lịch phòng", show: true },
    { to: "/approvals", label: "Duyệt đặt phòng", show: canManage },
    { to: "/catalog", label: "Loại phòng & thiết bị", show: canManage },
    { to: "/stats", label: "Thống kê", show: canManage },
    { to: "/users", label: "Người dùng", show: role === "ADMIN" },
    { to: "/audit", label: "Nhật ký", show: role === "ADMIN" },
  ];

  // ROOMS-FEATURE: LOGIN - xóa thông tin xác thực khi đăng xuất.
  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="bg-brand text-white shadow">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Đại học Nguyễn Trãi" className="h-11 w-11 rounded-full bg-white object-contain" />
            <span className="leading-tight">
              <span className="block text-lg font-bold">RoomS Đại Học Nguyễn Trãi</span>
              <span className="block text-xs opacity-90">Quản lý sử dụng phòng</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <NavLink to="/notifications" className="hover:underline">
              Thông báo
              {unread > 0 && (
                <span className="ml-1 rounded-full bg-accent px-1.5 text-xs font-semibold">{unread}</span>
              )}
            </NavLink>
            <NavLink to="/account" className="text-right leading-tight hover:underline">
              <span className="block font-medium">{auth?.fullName}</span>
              <span className="block text-xs opacity-80">{ROLE_TEXT[role] || role}</span>
            </NavLink>
            <button onClick={handleLogout} className="!bg-white !text-brand hover:!bg-gray-100">
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh_-_4rem)] flex-col md:flex-row">
        <aside className="border-b border-slate-200 bg-white shadow-sm md:min-h-[calc(100vh_-_4rem)] md:w-60 md:shrink-0 md:border-b-0 md:border-r">
          <div className="mx-auto w-full max-w-7xl px-4 py-2 md:sticky md:top-0 md:px-3 md:py-5">
            <p className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 md:block">
              Danh mục
            </p>
            <nav className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
              {links.filter((l) => l.show).map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === "/"}
                  className={({ isActive }) =>
                    "shrink-0 rounded-md border-l-4 px-3 py-2.5 text-sm transition-colors " +
                    (isActive || (l.to === "/calendar" && location.pathname === "/calendar-month")
                      ? "border-brand bg-blue-50 font-semibold text-brand-dark"
                      : "border-transparent text-slate-700 hover:bg-slate-100 hover:text-brand-dark")}>
                  {l.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
