# HỒ SƠ DỰ ÁN ROOMS

Cập nhật: 18/12/2026

## 1. Tổng quan

RoomS là ứng dụng web quản lý việc sử dụng phòng tại Trường Đại học Nguyễn Trãi. Hệ thống hỗ trợ tra cứu phòng và lịch trống, gửi và xử lý yêu cầu đặt phòng, quản lý danh mục phòng, thiết bị, tài khoản và theo dõi hoạt động.

Tài liệu này ghi lại phạm vi và cấu trúc hiện có của mã nguồn. Khi mô tả chức năng hoặc kết quả kiểm thử, cần đối chiếu với phiên bản đang chạy; phân biệt rõ chức năng đã hoàn thiện và chức năng dự kiến.

## 2. Công nghệ

| Thành phần | Công nghệ khai báo trong dự án |
|---|---|
| Backend | Java 21, Spring Boot 4.0.9, Maven |
| API và bảo mật | Spring Web MVC, Spring Security, JWT (JJWT 0.12.6), BCrypt |
| Lưu trữ | MySQL, Spring Data JPA / Hibernate |
| Backend bổ trợ | Validation, Spring Mail, Lombok |
| Frontend | React 19.3.1, Vite 8.3.6, React Router 7.18.6 |
| Giao diện | Tailwind CSS 4.3.5, font Be Vietnam Pro |

Các phiên bản frontend có ký hiệu caret trong package.json; phiên bản cài đặt thực tế được xác định bởi lockfile của dự án.

## 3. Cấu trúc và kiến trúc

Dự án được chia thành frontend React, backend Spring Boot và cơ sở dữ liệu MySQL.

- Frontend: các trang nằm trong frontend/src/pages; frontend/src/api.js tập trung gọi API.
- Backend: package vn.edu.nguyentrai.rooms gồm config, controller, dto, entity, repository, security và service.
- Database: các entity JPA ánh xạ tới bảng MySQL; quan hệ phòng-thiết bị dùng bảng liên kết room_equipment.
- Luồng xử lý chính: trang React gửi HTTP request đến controller; controller kiểm tra dữ liệu và chuyển nghiệp vụ cho service; service sử dụng repository để đọc/ghi dữ liệu.

## 4. Vai trò người dùng

| Vai trò | Quyền hạn chính |
|---|---|
| STUDENT | Tra cứu phòng; gửi yêu cầu đặt phòng; xem và hủy lượt đặt của mình; sử dụng chức năng tài khoản và thông báo |
| LECTURER | Tra cứu phòng và đặt phòng; yêu cầu đặt phòng được duyệt tự động theo quy tắc hiện tại |
| ROOM_MANAGER | Xử lý yêu cầu chờ duyệt; quản lý phòng, loại phòng và thiết bị; tra cứu lượt đặt và thống kê |
| ADMIN | Quản trị người dùng và thực hiện các quyền quản lý hệ thống |

Các quyền chi tiết được cấu hình tại SecurityConfig và kiểm tra bổ sung trong service.

## 5. Nghiệp vụ chính

### 5.1. Đăng nhập và tài khoản

Người dùng đăng nhập bằng tên đăng nhập và mật khẩu. Backend xác thực mật khẩu bằng BCrypt, tạo JWT và xử lý yêu cầu theo cơ chế stateless. Phiên JWT cũ có thể bị vô hiệu khi tokenVersion của tài khoản thay đổi.

Người dùng có thể yêu cầu khôi phục mật khẩu qua email, đổi mật khẩu khi đã đăng nhập và yêu cầu đổi email khôi phục. Liên kết xác nhận dùng token một lần, lưu dạng băm và có thời hạn 30 phút; yêu cầu gửi lại có giới hạn thời gian chờ.

### 5.2. Tra cứu phòng

Người dùng đã đăng nhập có thể xem danh sách phòng, thông tin phòng, loại phòng và thiết bị; có thể tìm phòng trống theo ngày và khung giờ. Các thao tác thêm, sửa, xóa danh mục được giới hạn cho ADMIN và ROOM_MANAGER.

### 5.3. Đặt phòng

Backend kiểm tra ngày, khung giờ, trạng thái hoạt động của phòng và lịch đặt hiện có. Hai khung giờ bị coi là trùng khi chúng giao nhau trong cùng ngày và cùng phòng. Các lượt PENDING và APPROVED được tính là chiếm lịch.

Trong một giao dịch, hệ thống khóa dòng phòng trước khi kiểm tra trùng lịch để tránh hai yêu cầu đồng thời cùng chiếm một phòng. STUDENT tạo lượt đặt ở trạng thái PENDING; LECTURER, ROOM_MANAGER và ADMIN được tự động đặt ở trạng thái APPROVED.

### 5.4. Duyệt, từ chối và hủy

ROOM_MANAGER hoặc ADMIN xem danh sách chờ duyệt và duyệt hoặc từ chối yêu cầu. Chỉ lượt PENDING mới được quyết định. Người đặt nhận thông báo kết quả; hệ thống cũng gửi email theo luồng nghiệp vụ.

Lượt PENDING hoặc APPROVED có thể được hủy theo điều kiện nghiệp vụ hiện tại; lý do hủy được lưu cùng lượt đặt. Hoạt động đặt, quyết định và hủy được ghi nhận trong nhật ký hệ thống.

### 5.5. Quản trị và theo dõi

Hệ thống có các chức năng quản lý người dùng, phòng, loại phòng, thiết bị; tra cứu toàn bộ lượt đặt; xem thống kê, nhật ký hoạt động, thông báo và lịch phòng. Email được gửi qua Spring Mail; các thao tác gửi email được xử lý bất đồng bộ ở những luồng đã cấu hình.

## 6. Các API tiêu biểu

| Nhóm | Đường dẫn tiêu biểu | Quyền |
|---|---|---|
| Xác thực | POST /api/auth/login, /forgot-password, /reset-password, /verify-email-change | Các endpoint trong /api/auth/** được cho phép truy cập không cần đăng nhập |
| Phòng | GET /api/rooms, /api/rooms/available, /api/rooms/{id} | Người dùng đã đăng nhập |
| Loại phòng, thiết bị | GET /api/room-types/**, GET /api/equipment/** | Người dùng đã đăng nhập |
| Đặt phòng | POST /api/bookings, GET /api/bookings/my, GET /api/bookings/calendar | Người dùng đã đăng nhập |
| Duyệt và quản lý đặt phòng | /api/bookings/pending, /api/bookings/manage, /api/bookings/{id}/approve, /reject | ADMIN hoặc ROOM_MANAGER |
| Quản lý danh mục | Thêm, sửa, xóa phòng, loại phòng và thiết bị | ADMIN hoặc ROOM_MANAGER |
| Thống kê | /api/stats/** | ADMIN hoặc ROOM_MANAGER |
| Người dùng, nhật ký | /api/users/**, /api/audit-logs/** | ADMIN |
| Tài khoản, thông báo | /api/account/**, /api/notifications/** | Người dùng đã đăng nhập |

Các đường dẫn trên là nhóm chức năng chính; tham số và phương thức HTTP cụ thể xem trong các controller tương ứng.

## 7. Cơ sở dữ liệu

Cơ sở dữ liệu có các bảng nghiệp vụ chính:

1. roles — danh sách vai trò.
2. users — tài khoản và thông tin người dùng.
3. room_types — loại phòng.
4. rooms — thông tin phòng.
5. equipment — danh mục thiết bị.
6. room_equipment — liên kết phòng với thiết bị.
7. bookings — lượt đặt phòng.
8. notifications — thông báo trong ứng dụng.
9. audit_logs — nhật ký thao tác.
10. password_reset_tokens — token khôi phục mật khẩu.
11. email_change_tokens — token xác nhận đổi email.

Các trạng thái đặt phòng trong mã nguồn: PENDING, APPROVED, REJECTED và CANCELLED. MySQL được cấu hình với Hibernate ddl-auto=update; cấu hình này phù hợp cho quá trình phát triển hiện tại, không thay thế quy trình migration có kiểm soát khi triển khai lâu dài.

## 8. Các màn hình hiện có

Frontend có các trang đăng nhập, quên/đặt lại mật khẩu, danh sách phòng, đặt phòng, lượt đặt của tôi, lịch tuần/tháng, duyệt đặt phòng, quản lý lượt đặt, danh mục phòng/thiết bị, quản lý người dùng, thống kê, nhật ký, thông báo, tài khoản và xác minh email.

Trong báo cáo, bản thiết kế ở Chương 3 là bản minh họa thiết kế; ảnh chụp ứng dụng đang chạy được trình bày ở phần kết quả giao diện Chương 4.

## 9. Tiến độ nội dung báo cáo

- Chương 2: biểu đồ Use Case tổng quát, các đặc tả Use Case, biểu đồ tuần tự Đăng nhập và Đặt phòng, biểu đồ hoạt động Đặt phòng và Duyệt/Từ chối.
- Chương 3: kiến trúc và biểu đồ gói; thiết kế gói; thiết kế lớp; quy chuẩn và bản phác thảo giao diện; danh sách bảng và biểu đồ E-R.
- Chương 4: công cụ và công nghệ; kết quả chức năng, ảnh giao diện thật; kiểm thử các luồng quan trọng.
- Phần cuối: kết luận, hướng phát triển, phụ lục, tài liệu tham khảo và danh mục từ viết tắt.

## 10. Kiểm thử và hướng dẫn phát triển

Backend có thư mục kiểm thử riêng; cần chạy kiểm thử trên phiên bản mã nguồn hiện tại trước khi ghi kết quả vào báo cáo. Các tình huống nghiệp vụ nên kiểm tra gồm đăng nhập thành công/thất bại, tra cứu phòng trống, đặt phòng hợp lệ, đặt trùng lịch, duyệt/từ chối và hủy lượt đặt.

Backend dùng cổng 8080; frontend chạy bằng Vite. Thông tin kết nối MySQL, khóa JWT và tài khoản email cần được cấu hình cục bộ, không đưa mật khẩu hoặc khóa bí mật vào tài liệu hay kho mã nguồn. Tệp mẫu cấu hình backend hiện có tại application-local.properties.example.