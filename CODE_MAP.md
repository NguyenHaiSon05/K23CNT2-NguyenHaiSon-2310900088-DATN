# Bản đồ tìm chức năng trong mã nguồn RoomS

Trong VS Code hoặc IntelliJ, nhấn `Ctrl + Shift + F`, tìm đúng nhãn `ROOMS-FEATURE: ...` hoặc `ROOMS-SECURITY: ...`. Các nhãn chỉ là chú thích để điều hướng mã nguồn, không thay đổi cách ứng dụng chạy.

## Các chức năng chính

| Nhãn tìm kiếm | Luồng file nên mở theo thứ tự |
|---|---|
| `ROOMS-FEATURE: LOGIN` | `frontend/src/pages/LoginPage.jsx` → `controller/AuthController.java` → `service/AuthService.java` → `security/JwtUtil.java` và `security/JwtAuthFilter.java` → `repository/UserRepository.java` / `entity/User.java` |
| `ROOMS-SECURITY: AUTHORIZATION` | `config/SecurityConfig.java`; xem thêm `security/JwtAuthFilter.java` và `entity/Role.java` |
| `ROOMS-FEATURE: ROOM_SEARCH` | `frontend/src/pages/RoomListPage.jsx` hoặc `BookingPage.jsx` → `controller/RoomController.java` → `service/RoomService.java` → `repository/RoomRepository.java` và `BookingRepository.java` → `entity/Room.java` |
| `ROOMS-FEATURE: ROOM_MANAGEMENT` | `frontend/src/pages/RoomListPage.jsx` → `controller/RoomController.java` → `service/RoomService.java` → `repository/RoomRepository.java` → `entity/Room.java` |
| `ROOMS-FEATURE: ROOM_CATALOG` | `frontend/src/pages/CatalogPage.jsx` → `controller/RoomTypeController.java` / `EquipmentController.java` → các service tương ứng → entity `RoomType` / `Equipment` |
| `ROOMS-FEATURE: BOOKING_CREATE` | `frontend/src/pages/BookingPage.jsx` → `controller/BookingController.java` → `service/BookingService.java` → `repository/RoomRepository.java` / `BookingRepository.java` → `entity/Booking.java` |
| `ROOMS-FEATURE: BOOKING_APPROVAL` | `frontend/src/pages/ApprovalPage.jsx` → `controller/BookingController.java` → `service/BookingService.java` → `repository/BookingRepository.java`; thao tác còn gọi notification và email services |
| `ROOMS-FEATURE: BOOKING_HISTORY_CANCEL` | `frontend/src/pages/MyBookingsPage.jsx` → `controller/BookingController.java` → `service/BookingService.java` → `repository/BookingRepository.java` → `entity/Booking.java` |
| `ROOMS-FEATURE: BOOKING_MANAGEMENT` | `frontend/src/pages/BookingManagementPage.jsx` → `controller/BookingController.java` → `service/BookingService.java` → `repository/BookingRepository.java` |
| `ROOMS-FEATURE: NOTIFICATIONS` | `frontend/src/components/Layout.jsx` / `pages/NotificationsPage.jsx` → `controller/NotificationController.java` → `service/NotificationService.java` → `repository/NotificationRepository.java` → `entity/Notification.java` |
| `ROOMS-FEATURE: USER_MANAGEMENT` | `frontend/src/pages/UsersPage.jsx` → `controller/UserController.java` → `service/UserService.java` → `repository/UserRepository.java` → `entity/User.java` |
| `ROOMS-FEATURE: STATISTICS` | `frontend/src/pages/StatsPage.jsx` → `controller/StatsController.java` → `service/StatsService.java` → các truy vấn trong repository phòng và lượt đặt |
| `ROOMS-FEATURE: AUDIT_LOG` | `frontend/src/pages/AuditPage.jsx` → `controller/AuditController.java` → `service/AuditService.java` → `repository/AuditLogRepository.java` → `entity/AuditLog.java` |
| `ROOMS-FEATURE: PASSWORD_RESET` | `frontend/src/pages/ForgotPasswordPage.jsx` / `ResetPasswordPage.jsx` → `controller/AuthController.java` → `service/PasswordResetService.java` → token repository/entity và `EmailService.java` |
| `ROOMS-FEATURE: EMAIL_CHANGE` | `frontend/src/pages/AccountPage.jsx` / `VerifyEmailChangePage.jsx` → `controller/AccountController.java` / `AuthController.java` → `service/EmailChangeService.java` → token repository/entity và `EmailService.java` |
| `ROOMS-FEATURE: ACCOUNT_PASSWORD` | `frontend/src/pages/AccountPage.jsx` → `controller/AccountController.java` → `service/AccountService.java` |
| `ROOMS-FEATURE: ACCOUNT_PROFILE` | `frontend/src/pages/AccountPage.jsx` → `controller/AccountController.java` → `service/AccountService.java` |

## Tìm phần dữ liệu

Tìm một trong các nhãn `ROOMS-DATA: ...` để mở entity ánh xạ tới bảng tương ứng:

| Nhãn | Entity | Bảng MySQL |
|---|---|---|
| `ROOMS-DATA: USER` | `User.java` | `users` |
| `ROOMS-DATA: ROLE` | `Role.java` | `roles` |
| `ROOMS-DATA: ROOM` | `Room.java` | `rooms` |
| `ROOMS-DATA: ROOM_TYPE` | `RoomType.java` | `room_types` |
| `ROOMS-DATA: EQUIPMENT` | `Equipment.java` | `equipment` |
| `ROOMS-DATA: BOOKING` | `Booking.java` | `bookings` |
| `ROOMS-DATA: NOTIFICATION` | `Notification.java` | `notifications` |
| `ROOMS-DATA: AUDIT_LOG` | `AuditLog.java` | `audit_logs` |
| `ROOMS-DATA: PASSWORD_RESET_TOKEN` | `PasswordResetToken.java` | `password_reset_tokens` |
| `ROOMS-DATA: EMAIL_CHANGE_TOKEN` | `EmailChangeToken.java` | `email_change_tokens` |

## Cách lần theo 

1. Tìm nhãn chức năng để mở giao diện và method bắt đầu.
2. Tìm cùng nhãn ở `Controller` để xác định endpoint.
3. Tìm nhãn ở `Service` để giải thích quy tắc nghiệp vụ.
4. Tìm nhãn ở `Repository` để chỉ truy vấn database.
5. Tìm `ROOMS-DATA: ...` để chỉ entity ánh xạ bảng MySQL.

Ví dụ, tìm `ROOMS-FEATURE: BOOKING_CREATE`, rồi trình bày: giao diện gửi yêu cầu → Controller nhận → Service kiểm tra → Repository truy vấn/lưu → `Booking` ánh xạ bảng `bookings`.
