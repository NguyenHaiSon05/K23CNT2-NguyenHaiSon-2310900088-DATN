import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ROOMS-FEATURE: PASSWORD_RESET - yêu cầu gửi liên kết khôi phục mật khẩu.
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch("http://localhost:8080/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || "Không gửi được yêu cầu khôi phục mật khẩu");
      }
      setMessage(data?.message || "Nếu email được đăng ký, hướng dẫn khôi phục sẽ được gửi đến địa chỉ đó.");
    } catch (err) {
      setError(err.message || "Không kết nối được máy chủ");
    } finally {
      setSubmitting(false);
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
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">ROOMS · HỖ TRỢ TÀI KHOẢN</p>
            <h2 className="mb-4 text-3xl font-bold leading-tight lg:text-4xl">Khôi phục quyền truy cập</h2>
            <p className="max-w-lg text-sm leading-6 text-blue-50 lg:text-base">
              Nhập email đã đăng ký. RoomS sẽ gửi hướng dẫn để bạn tạo lại mật khẩu và tiếp tục sử dụng hệ thống.
            </p>

            <div className="mt-6 space-y-2">
              {[
                "Sử dụng email gắn với tài khoản RoomS",
                "Mở liên kết khôi phục được gửi qua email",
                "Tạo mật khẩu mới để đăng nhập lại",
              ].map((item, index) => (
                <div key={item} className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs text-white backdrop-blur-sm sm:text-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-semibold">{index + 1}</span>
                  <span>{item}</span>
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
              <h1 className="!mb-2 !text-2xl !font-bold !text-brand-dark">Quên mật khẩu?</h1>
              <p className="text-sm leading-6 text-slate-500">Nhập email đã đăng ký với tài khoản RoomS để nhận hướng dẫn khôi phục.</p>
            </div>

            {error && <p className="error mb-4" role="alert">{error}</p>}
            {message && <p className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800" role="status">{message}</p>}

            {!message && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="recovery-email" className="block text-sm font-medium text-slate-700">Email trường</label>
                  <input id="recovery-email" type="email" autoComplete="email" required placeholder="name@ntu.edu.vn" value={email}
                  onChange={(e) => setEmail(e.target.value)} className="w-full !rounded-xl !px-4 !py-2.5 !text-sm" />
                </div>
                <button type="submit" className="w-full !rounded-xl !py-2.5 !text-sm !font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60" disabled={submitting}>
                  {submitting ? "Đang gửi..." : "Gửi hướng dẫn khôi phục"}
                </button>
              </form>
            )}

            <p className="mt-5 text-center text-sm md:text-left">
              <Link to="/login" className="font-medium text-blue-700 hover:underline">← Quay lại đăng nhập</Link>
            </p>
            <p className="mt-8 text-center text-xs text-slate-400">Trường Đại học Nguyễn Trãi</p>
          </div>
        </section>
      </div>
    </main>
  );
}
