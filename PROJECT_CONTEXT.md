# HỒ SƠ ĐỒ ÁN RoomS (bản cập nhật 08/12/2026)

> Dán toàn bộ file này vào đầu chat mới (hoặc tải vào project knowledge), rồi nói rõ cần viết chương nào.
> Lưu ý cho người viết báo cáo: chỉ mô tả những gì đã làm. Phần chưa làm ghi là "hướng phát triển".
> Các mục đánh dấu (*) là phần sinh viên cần tự xác nhận lại trên máy trước khi đưa vào báo cáo.

## 1. Thông tin chung
- Đề tài: Xây dựng hệ thống quản lý sử dụng phòng của Trường Đại học Nguyễn Trãi (RoomS)
- Sinh viên: Nguyễn Hải Sơn, lớp K23CNT2 (*kiểm tra lại mã sinh viên: repo GitHub ghi 2310900088)
- Thời gian code: 16/11 đến 06/12/2026, sau đó kiểm thử, báo cáo và demo
- Repo: https://github.com/NguyenHaiSon05/K23CNT2-NguyenHaiSon-2310900088-DATN (Public)
- Vai trò: Sinh viên (STUDENT), Giảng viên (LECTURER), Quản lý phòng (ROOM_MANAGER), Quản trị viên (ADMIN)

## 2. Công nghệ đã chốt (kèm lý do, dùng cho bảo vệ)
| Thành phần | Phiên bản | Lý do chọn |
|---|---|---|
| JDK | Temurin 21.0.13 (LTS) | Bản LTS ổn định, Spring Boot hỗ trợ tốt |
| Spring Boot | 4.0.9 (Hibernate 7.2.25, Tomcat 11) | Trang spring.io lúc tạo chỉ có nhánh 4.x ổn định |
| Maven | Maven Wrapper (mvnw) | Mọi máy dùng cùng phiên bản Maven |
| MySQL | 8.0.43, database `rooms`, utf8mb4_unicode_ci | Lưu tiếng Việt có dấu, không phân biệt hoa thường |
| JWT | jjwt 0.12.6 (HS384) | Xác thực không lưu phiên, hợp kiến trúc React + Spring tách rời |
| Mã hóa mật khẩu | BCrypt | Mã hóa một chiều |
| Frontend | React (Vite 8.3.8), react-router-dom | Khởi động nhanh, chia trang |
| CSS | Tailwind CSS v4 (plugin @tailwindcss/vite), font Be Vietnam Pro | Giao diện gọn, đồng bộ, hiển thị tiếng Việt đẹp |
| Node / npm | v26.13.0 / 11.20.0 | |
| Công cụ | IntelliJ IDEA Ultimate 2025.2 (backend), VS Code 1.131 (frontend), Git, MySQL Workbench | |

Dependency backend: Spring Web, Spring Data JPA, MySQL Driver, Lombok, Validation, Spring Security, JJWT, Spring Mail.

## 3. Cấu trúc thư mục
```
G:\DoAnTotNghiep\RoomS
├── .gitignore            (chặn target/, .idea/, node_modules/, application-local.properties)
├── README.md
├── database/demo-data.sql
├── backend/              (Spring Boot, package vn.edu.nguyentrai.rooms)
│   └── src/main/java/vn/edu/nguyentrai/rooms/
│       ├── config/       CorsConfig, SecurityConfig, DataSeeder, GlobalExceptionHandler
│       ├── controller/   Auth, Account, Room, RoomType, Equipment, Booking, Stats, User, Notification, Audit
│       ├── dto/          LoginRequest/Response, ChangePasswordRequest, RoomRequest, BookingRequest/Response, UserRequest/Response, StatsResponse
│       ├── entity/       Role, User, RoomType, Room, Equipment, Booking, BookingStatus, Notification, AuditLog
│       ├── repository/   Role, User, RoomType, Room, Equipment, Booking, Notification, AuditLog
│       ├── security/     JwtUtil, JwtAuthFilter
│       └── service/      BookingService, EmailService, AuditService, NotificationService
└── frontend/src/
    ├── api.js            (apiFetch tự gắn token, lưu auth ở localStorage)
    ├── labels.jsx        (nhãn vai trò, định dạng ngày giờ, component Badge)
    ├── components/Layout.jsx (header hai tầng, menu theo vai trò, số thông báo chưa đọc)
    └── pages/            Login, RoomList, Booking, MyBookings, Calendar (tuần), MonthCalendar, Approval,
                          Catalog, Stats, Users, Audit, Notifications, Account
```
Kiến trúc: Controller (nhận/trả HTTP) → Service (nghiệp vụ, @Transactional) → Repository (Spring Data JPA) → MySQL. Frontend gọi REST API JSON, cổng 5173 gọi sang 8080 (đã cấu hình CORS).

## 4. Cơ sở dữ liệu (Hibernate tự tạo bảng, ddl-auto=update)
- **roles**(id, name UNIQUE): STUDENT, LECTURER, ROOM_MANAGER, ADMIN
- **users**(id, username UNIQUE, password [BCrypt], full_name, email UNIQUE, active, role_id → roles)
- **room_types**(id, name UNIQUE, description)
- **rooms**(id, room_code UNIQUE, name, capacity, location, status [ACTIVE|MAINTENANCE], room_type_id → room_types)
- **equipment**(id, name UNIQUE): Máy chiếu, Điều hòa, Micro, Máy tính, Bảng thông minh
- **room_equipment**(room_id, equipment_id): bảng trung gian quan hệ nhiều-nhiều rooms ↔ equipment
- **bookings**(id, room_id → rooms, user_id → users, booking_date, start_time, end_time, purpose, status [PENDING|APPROVED|REJECTED|CANCELLED], created_at)
- **notifications**(id, user_id → users, message, seen, created_at)
- **audit_logs**(id, username, action_type, detail, created_at)

Tổng cộng 9 bảng. (Cột `seen` thay vì `read` vì `read` là từ khóa MySQL.)

## 5. Xác thực và phân quyền
- Đăng nhập `POST /api/auth/login` → token JWT (username, role, hết hạn 24 giờ) cùng username, fullName, role.
- `JwtAuthFilter` (OncePerRequestFilter) đọc header `Authorization: Bearer <token>`, hợp lệ thì đặt danh tính vào SecurityContext, quyền dạng `ROLE_<tên>`.
- Session STATELESS, tắt CSRF (dùng header thay cookie). Chưa đăng nhập → 401, thiếu quyền → 403.
- Báo lỗi đăng nhập chung "Sai tên đăng nhập hoặc mật khẩu" để không lộ tài khoản nào tồn tại. Tài khoản bị khóa không đăng nhập được.
- Phân quyền hai tầng: (1) theo vai trò ở `SecurityConfig`; (2) theo đối tượng ở Service (ví dụ chỉ chủ lượt đặt hoặc quản lý mới hủy được; chỉ chủ thông báo mới đánh dấu đã đọc).
- Khóa JWT, mật khẩu DB và mail nằm trong `application-local.properties` (không lên Git), có file mẫu `.example`.

| API | Quyền |
|---|---|
| POST /api/auth/login | Mọi người |
| GET /api/rooms (có lọc minCapacity, roomTypeId, equipmentId), /api/rooms/{id}, /api/rooms/available, /api/room-types, /api/equipment | Đã đăng nhập |
| POST/PUT/DELETE /api/rooms, /api/room-types, /api/equipment | ADMIN, ROOM_MANAGER |
| POST /api/bookings, GET /api/bookings/my, GET /api/bookings/calendar | Đã đăng nhập |
| PUT /api/bookings/{id}/cancel | Chủ lượt đặt, hoặc ADMIN/ROOM_MANAGER (kiểm tra trong Service) |
| GET /api/bookings/pending, PUT /api/bookings/{id}/approve, /reject | ADMIN, ROOM_MANAGER |
| GET /api/stats | ADMIN, ROOM_MANAGER |
| /api/users/** (xem, thêm, sửa, khóa/mở khóa, đặt lại mật khẩu về 123456) | ADMIN |
| GET /api/audit-logs (200 thao tác gần nhất) | ADMIN |
| GET /api/notifications, /unread-count, PUT /{id}/read, /read-all | Đã đăng nhập (chỉ thấy của mình) |
| PUT /api/account/change-password | Đã đăng nhập (tự đổi mật khẩu của mình) |

Giao diện ẩn/hiện menu theo vai trò, nhưng bảo vệ thật nằm ở backend.

## 6. Quy tắc nghiệp vụ
- Giảng viên, Quản lý phòng, Admin đặt phòng trống: tự duyệt (APPROVED). Sinh viên: chờ duyệt (PENDING).
- Lượt PENDING và APPROVED đều "giữ chỗ"; REJECTED và CANCELLED giải phóng phòng.
- Hai khoảng giờ trùng khi: `start_cũ < end_mới` và `end_cũ > start_mới`. Hai ca nối tiếp (7-9 rồi 9-11) không trùng.
- Không đặt ngày/giờ đã qua, giờ kết thúc phải sau giờ bắt đầu, không đặt phòng đang bảo trì.
- Chỉ lượt PENDING mới được duyệt/từ chối. Chỉ PENDING/APPROVED mới hủy được.
- Người đặt luôn lấy từ token, không nhận từ client (chống giả danh).
- Khóa tài khoản dùng cờ `active` (giữ lịch sử), không cho admin tự khóa chính mình.
- Xóa loại phòng/thiết bị đang được dùng bị chặn bởi khóa ngoại → 409 với thông báo tiếng Việt.
- Đổi mật khẩu: phải đúng mật khẩu cũ, mật khẩu mới từ 6 ký tự và khác mật khẩu cũ (sai trả 400, không phải 401 để giao diện không tự đăng xuất).

## 7. Chống trùng lịch (điểm nhấn khi bảo vệ)
Vấn đề: hai người cùng đặt một phòng cùng lúc đều thấy "chưa ai đặt" rồi cùng lưu (race condition).
Giải pháp trong `BookingService.create` (@Transactional):
1. Kiểm tra giờ hợp lệ.
2. `roomRepository.findByIdForUpdate` dùng `@Lock(PESSIMISTIC_WRITE)` → MySQL chạy `SELECT ... FOR UPDATE`, khóa dòng phòng; các yêu cầu đặt cùng phòng xếp hàng.
3. `countOverlapping` đếm lượt chồng giờ (đã nằm trong khóa nên kết quả đáng tin). >0 thì trả 409.
4. Lưu booking, ghi nhật ký và tạo thông báo cùng giao dịch; khóa nhả khi giao dịch kết thúc.
Phải khóa trước, kiểm tra sau. Phương án thay thế để nhắc khi hỏi: optimistic lock (cột version).

Tìm phòng trống: truy vấn phòng ACTIVE không nằm trong danh sách phòng có lượt chồng giờ (cùng công thức).

## 8. Chức năng đã hoàn thành (khoảng 10 nhóm, trên 40 chức năng con)
1. **Xác thực, phân quyền:** đăng nhập JWT, đăng xuất, 4 vai trò, tài khoản demo (mật khẩu 123456): admin, quanly, giangvien, sinhvien
2. **Phòng:** xem, thêm, sửa, xóa, gán thiết bị; lọc theo sức chứa tối thiểu, loại phòng, thiết bị (có ô lọc trên giao diện)
3. **Loại phòng và thiết bị:** trang "Loại phòng & thiết bị" (thêm, sửa, xóa loại phòng; thêm, xóa thiết bị)
4. **Đặt phòng:** tìm phòng trống theo ngày giờ, đặt phòng, chống trùng lịch, tự duyệt theo vai trò, "Lịch của tôi", hủy
5. **Duyệt:** danh sách chờ duyệt, duyệt, từ chối
6. **Lịch:** lịch tuần (lưới giờ 6h-19h) và lịch tháng (lưới 6 hàng x 7 cột), xanh = đã duyệt, vàng = chờ
7. **Thông báo:** email bất đồng bộ (@Async, Gmail SMTP + mật khẩu ứng dụng) khi đặt, duyệt, từ chối; thông báo trong hệ thống (quản lý nhận khi có yêu cầu chờ duyệt, người đặt nhận khi được duyệt/từ chối/bị quản lý hủy), số chưa đọc cập nhật mỗi 20 giây
8. **Nhật ký thao tác (audit_logs):** ghi đăng nhập, đặt/duyệt/từ chối/hủy, thêm/sửa/xóa phòng, tạo/khóa/mở khóa tài khoản, đặt lại và đổi mật khẩu; chỉ Admin xem
9. **Thống kê:** tổng phòng, tổng lượt đặt, theo trạng thái, top 5 phòng được đặt nhiều
10. **Người dùng:** Admin thêm, sửa, khóa/mở khóa, đặt lại mật khẩu; mọi người dùng tự đổi mật khẩu ở trang "Tài khoản của tôi" (*xác nhận đã chạy được)
11. **Giao diện:** Tailwind, header hai tầng, menu theo vai trò, màu chủ đạo xanh dương (#1E5BB8) và đỏ nhấn (#D32F2F) theo logo trường, trang đăng nhập có logo, nhãn trạng thái có màu, ngày giờ dạng Việt Nam
12. Dữ liệu demo `database/demo-data.sql`, README hướng dẫn chạy

## 9. Chưa làm (ghi vào báo cáo là hướng phát triển)
- Đặt phòng lặp hàng tuần, nhập thời khóa biểu từ Excel, Docker (ba mục mở rộng của đề)
- Trang cho quản lý xem toàn bộ lượt đặt (lọc theo ngày, phòng, trạng thái)
- Email khi hủy đặt phòng (thông báo trong hệ thống thì đã có)
- Nhật ký chưa ghi đăng nhập thất bại, chưa phân trang
- Kiểm thử tự động (hiện kiểm thử thủ công bằng PowerShell và giao diện)

## 10. Hạn chế đã biết (nên nêu thành thật trong báo cáo)
- Token vẫn dùng được đến khi hết hạn (24 giờ) kể cả sau khi tài khoản bị khóa hoặc đổi mật khẩu.
- Token lưu ở localStorage (script độc hại có thể đọc); hướng cải tiến: cookie HttpOnly.
- Email gửi nền không có hàng đợi/gửi lại; server tắt giữa chừng thì mất mail.
- Thông báo trong hệ thống dùng polling 20 giây; hướng cải tiến: WebSocket hoặc Server-Sent Events.
- `ddl-auto=update` chỉ phù hợp giai đoạn phát triển; sản phẩm thật nên dùng migration (Flyway).
- Lọc phòng thực hiện trong bộ nhớ, đủ cho vài chục phòng; quy mô lớn nên chuyển sang truy vấn DB.
- Bảng nhật ký sẽ lớn dần, cần phân trang và lưu trữ định kỳ.
- Mật khẩu đặt lại mặc định 123456 (chỉ phù hợp demo).

## 11. Bằng chứng kiểm thử đã có (nên chụp ảnh đưa vào báo cáo)
| Tình huống | Kết quả |
|---|---|
| Gọi /api/rooms không token | 401 |
| Sinh viên DELETE/POST phòng | 403 |
| Thêm phòng trùng mã | 409 |
| Sức chứa = 0 | 400 |
| Sinh viên đặt phòng | PENDING |
| Giảng viên đặt phòng | APPROVED |
| Đặt chồng giờ (8-10 trên lượt 7-9) | 409 |
| Đặt nối tiếp (9-11 sau 7-9) | Thành công |
| Sinh viên gọi /api/users | 403 |
| Sinh viên gọi /api/audit-logs, /api/stats | 403 |
| Xóa loại phòng đang có phòng dùng | 409, báo "đang được sử dụng" |
| Đổi mật khẩu sai mật khẩu cũ | 400 |

## 12. Kịch bản demo (8-10 phút)
1. Đăng nhập sinhvien (JWT, vai trò hiển thị) 2. Tìm phòng trống, đặt → chờ duyệt 3. Đặt trùng giờ → bị chặn (@Transactional + khóa dòng) 4. Đăng nhập quanly: thấy thông báo, duyệt 5. Xem lịch tuần và lịch tháng 6. Đăng nhập giangvien đặt → tự duyệt, có email 7. Đăng nhập admin: CRUD phòng, người dùng, thống kê, nhật ký 8. Gọi API bằng token sinh viên → 403.

## 13. Cách chạy
1. Tạo DB: `CREATE DATABASE rooms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
2. Copy `application-local.properties.example` thành `application-local.properties`, điền mật khẩu MySQL, JWT secret (≥32 ký tự), thông tin mail.
3. Backend: `cd backend` rồi `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"` (cổng 8080; lần đầu tự tạo bảng, vai trò và 4 tài khoản demo)
4. Chạy `database/demo-data.sql` trong MySQL Workbench (cần có room_types và equipment trước)
5. Frontend: `cd frontend`, `npm install`, `npm run dev` (cổng 5173)

## 14. Dữ liệu cần bổ sung từ máy sinh viên
- Ảnh giao diện từng trang (đăng nhập, phòng, đặt phòng, duyệt, lịch tuần, lịch tháng, thống kê, người dùng, danh mục, nhật ký, thông báo, tài khoản), ảnh test 401/403/409, ảnh email nhận được
- ERD: MySQL Workbench → Database → Reverse Engineer → schema `rooms` (9 bảng)
- Từ điển dữ liệu: `DESCRIBE <bảng>;` hoặc `SHOW CREATE TABLE <bảng>;`
- Code các file quan trọng nếu cần trích dẫn: BookingService.java, SecurityConfig.java, JwtAuthFilter.java, các entity
