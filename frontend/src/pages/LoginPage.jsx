import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveAuth } from "../api";
import logo from "../assets/logo.png";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ROOMS-FEATURE: LOGIN - gửi thông tin đăng nhập và lưu JWT khi thành công.
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        setError("Sai tên đăng nhập hoặc mật khẩu");
        return;
      }
      saveAuth(await res.json());
      navigate("/");
    } catch {
      setError("Không kết nối được máy chủ");
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-0 md:flex md:items-center md:justify-center md:p-6 lg:p-8">
      <div className="grid min-h-screen w-full bg-white shadow-xl md:min-h-[calc(100vh-7rem)] md:max-w-6xl md:grid-cols-2 md:overflow-hidden md:rounded-3xl">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#103b78] via-[#1859a8] to-[#3186c7] p-8 text-white md:flex lg:p-10">
          <div aria-hidden="true" className="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10 bg-white/5" />
          <div aria-hidden="true" className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10 bg-white/5" />

          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 shadow-lg">
              <img src={logo} alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="text-lg font-bold">RoomS</p>
              <p className="text-sm text-blue-100">Đại học Nguyễn Trãi</p>
            </div>
          </div>

          <div className="relative z-10 max-w-xl py-8">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">ROOM MANAGEMENT SYSTEM</p>
            <h2 className="mb-4 text-3xl font-bold leading-tight lg:text-4xl">Quản lý phòng học tập trung và thuận tiện</h2>
            <p className="max-w-lg text-sm leading-6 text-blue-50 lg:text-base">
              Tra cứu phòng trống, gửi yêu cầu đặt phòng và theo dõi lịch sử dụng trong cùng một hệ thống.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {[
                ["01", "Tra cứu phòng"],
                ["02", "Đặt phòng"],
                ["03", "Theo dõi lịch"],
              ].map(([number, label]) => (
                <div key={number} className="rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
                  <span className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 text-xs font-bold text-white">{number}</span>
                  <span className="text-xs font-medium text-white sm:text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-blue-100">RoomS · Hệ thống quản lý sử dụng phòng</p>
        </section>

        <section className="flex items-center justify-center px-6 py-8 sm:px-8 md:px-10 lg:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-6 text-center md:text-left">
              <img src={logo} alt="Đại học Nguyễn Trãi" className="mx-auto mb-5 h-20 w-20 object-contain md:hidden" />
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">ROOMS · NGUYỄN TRÃI</p>
              <h1 className="!mb-2 !text-2xl !font-bold !text-brand-dark">Đăng nhập</h1>
              <p className="text-sm leading-6 text-slate-500">Đăng nhập bằng tài khoản được cấp để sử dụng hệ thống.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="username" className="block text-sm font-medium text-slate-700">Tên đăng nhập</label>
                <input id="username" autoComplete="username" placeholder="Nhập tên đăng nhập" value={username}
                  onChange={(e) => setUsername(e.target.value)} className="w-full !rounded-xl !px-4 !py-2.5 !text-sm" />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">Mật khẩu</label>
                <input id="password" type="password" autoComplete="current-password" placeholder="Nhập mật khẩu" value={password}
                  onChange={(e) => setPassword(e.target.value)} className="w-full !rounded-xl !px-4 !py-2.5 !text-sm" />
              </div>
              <div className="flex justify-end text-sm">
                <Link to="/forgot-password" className="font-medium text-blue-700 hover:underline">Quên mật khẩu?</Link>
              </div>
              {error && <p className="error" role="alert">{error}</p>}
              <button type="submit" className="w-full !rounded-xl !py-2.5 !text-sm !font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">Đăng nhập</button>
            </form>

            <p className="mt-8 text-center text-xs text-slate-400">Trường Đại học Nguyễn Trãi</p>
          </div>
        </section>
      </div>
    </main>
  );
}
