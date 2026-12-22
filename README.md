RoomS - Hệ thống quản lý sử dụng phòng

Đồ án tốt nghiệp: Xây dựng hệ thống quản lý sử dụng phòng của Trường Đại học Nguyễn Trãi.

Sinh viên: Nguyễn Hải Sơn, lớp K23CNT2, mã sinh viên 2310900088
Hệ thống giúp sinh viên, giảng viên tìm phòng trống và đặt phòng; quản lý phòng duyệt yêu cầu; quản trị viên quản lý phòng, người dùng và theo dõi hoạt động.
<!-- Chèn ảnh giao diện: ![Danh sách phòng](docs/images/danh-sach-phong.png) -->
Vai trò người dùng
Vai trò	Quyền chính
Sinh viên	Xem phòng, tìm phòng trống, đặt phòng (chờ duyệt), xem và hủy lượt đặt của mình
Giảng viên	Như sinh viên, nhưng đặt phòng trống thì tự động được duyệt
Quản lý phòng	Duyệt hoặc từ chối yêu cầu, hủy lượt đặt, quản lý phòng, loại phòng, thiết bị, xem thống kê
Quản trị viên	Toàn quyền của quản lý phòng, thêm quản lý người dùng và xem nhật ký thao tác
Chức năng chính
Đăng nhập bằng JWT, phân quyền theo 4 vai trò
Quản lý phòng, loại phòng, thiết bị; lọc phòng theo sức chứa, loại phòng, thiết bị
Tìm phòng trống theo ngày và khung giờ, đặt phòng
Chống trùng lịch khi nhiều người đặt cùng lúc
Duyệt, từ chối, hủy đặt phòng
Lịch tuần và lịch tháng của từng phòng
Thông báo qua email và thông báo trong hệ thống
Thống kê: số lượt đặt theo trạng thái, phòng được đặt nhiều nhất
Quản lý người dùng (thêm, sửa, khóa, đặt lại mật khẩu), người dùng tự đổi mật khẩu
Nhật ký thao tác (ai làm gì, lúc nào)
Điểm kỹ thuật nổi bật
Chống trùng lịch: BookingService.create chạy trong @Transactional, khóa dòng phòng bằng SELECT ... FOR UPDATE (pessimistic lock) rồi mới kiểm tra khung giờ chồng nhau, nên hai yêu cầu đặt cùng một phòng phải xếp hàng.
Phân quyền hai tầng: theo vai trò ở SecurityConfig, theo đối tượng ở Service (ví dụ chỉ chủ lượt đặt hoặc quản lý mới hủy được).
Xác thực không lưu phiên: JWT gửi qua header Authorization, mật khẩu mã hóa BCrypt.
Email gửi nền (@Async), lỗi gửi mail không làm hỏng việc đặt phòng.
Công nghệ
Thành phần	Công nghệ
Backend	Java 21, Spring Boot 4.0.9, Spring Data JPA (Hibernate), Spring Security, JWT (jjwt)
Cơ sở dữ liệu	MySQL 8 (utf8mb4)
Frontend	ReactJS (Vite), react-router-dom, Tailwind CSS
Cấu trúc thư mục
RoomS
├── backend/     Spring Boot (controller, service, repository, entity, security, config)
├── frontend/    React (pages, components, api.js)
└── database/    demo-data.sql (dữ liệu mẫu)
Cách chạy

Yêu cầu: JDK 21, Node.js, MySQL 8.

Tạo database:
sql
CREATE DATABASE rooms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
Trong backend/src/main/resources/, copy application-local.properties.example thành application-local.properties và điền mật khẩu MySQL, khóa JWT (từ 32 ký tự). Phần cấu hình mail là tùy chọn, bỏ trống thì hệ thống chỉ không gửi được email.
Chạy backend (cổng 8080):
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"

Lần chạy đầu, hệ thống tự tạo các bảng, 4 vai trò và 4 tài khoản demo.

Nạp dữ liệu mẫu: mở database/demo-data.sql trong MySQL Workbench và chạy. Chạy sau bước 3 vì cần các bảng đã được tạo. Script xóa các lượt đặt phòng cũ và tạo lượt đặt mới theo ngày hiện tại.
Chạy frontend (cổng 5173):
cd frontend
npm install
npm run dev

Mở http://localhost:5173

Tài khoản demo

Mật khẩu chung: 123456

Tên đăng nhập	Vai trò
admin	Quản trị viên
quanly	Quản lý phòng
giangvien	Giảng viên
2310900088	Sinh viên
Hạn chế và hướng phát triển
Token còn hiệu lực đến khi hết hạn (24 giờ) kể cả sau khi tài khoản bị khóa; token đang lưu ở localStorage (hướng cải tiến: cookie HttpOnly).
Email gửi nền chưa có hàng đợi và gửi lại; thông báo trong hệ thống dùng polling 20 giây (hướng cải tiến: WebSocket hoặc Server-Sent Events).
Cấu hình ddl-auto=update chỉ phù hợp giai đoạn phát triển, nên dùng công cụ migration như Flyway khi triển khai thật.
Chưa có kiểm thử tự động, nhật ký chưa phân trang và chưa ghi đăng nhập thất bại.
Chưa làm: đặt phòng lặp hàng tuần, nhập thời khóa biểu từ Excel, đóng gói Docker, trang xem toàn bộ lượt đặt dành cho quản lý.