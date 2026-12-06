export const ROLE_TEXT = {
  STUDENT: "Sinh viên",
  LECTURER: "Giảng viên",
  ROOM_MANAGER: "Quản lý phòng",
  ADMIN: "Quản trị viên",
};

// "2026-12-08" -> "08/12/2026"
export function formatDate(iso) {
  return iso ? iso.split("-").reverse().join("/") : "";
}

// "07:00:00" -> "07:00"
export function formatTime(t) {
  return t ? t.slice(0, 5) : "";
}

export function Badge({ color, children }) {
  const colors = {
    green: "bg-green-100 text-green-700",
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-700",
    gray: "bg-gray-200 text-gray-600",
    orange: "bg-orange-100 text-orange-700",
  };
  return (
    <span className={"rounded-full px-2 py-0.5 text-xs " + colors[color]}>{children}</span>
  );
}

// "2026-12-08T09:30:15" -> "08/12/2026 09:30"
export function formatDateTime(iso) {
  if (!iso) return "";
  const [date, time] = iso.split("T");
  return date.split("-").reverse().join("/") + " " + time.slice(0, 5);
}