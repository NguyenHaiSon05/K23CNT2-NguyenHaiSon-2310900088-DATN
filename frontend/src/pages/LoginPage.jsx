import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveAuth } from "../api";
import logo from "../assets/logo.png";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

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
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <img src={logo} alt="Đại học Nguyễn Trãi" className="mx-auto h-24 w-24 object-contain" />
          <h1 className="mt-2 !mb-1 !text-xl">Hệ thống quản lý sử dụng phòng</h1>
          <p className="text-sm text-gray-500">Trường Đại học Nguyễn Trãi</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input placeholder="Tên đăng nhập" value={username}
            onChange={(e) => setUsername(e.target.value)} className="w-full" />
          <input type="password" placeholder="Mật khẩu" value={password}
            onChange={(e) => setPassword(e.target.value)} className="w-full" />
          {error && <p className="error">{error}</p>}
          <button type="submit" className="w-full">Đăng nhập</button>
        </form>
      </div>
    </div>
  );
}