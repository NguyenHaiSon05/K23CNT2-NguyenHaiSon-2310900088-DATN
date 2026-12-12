USE rooms;

INSERT IGNORE INTO room_types (name, description) VALUES
('Phòng học lý thuyết', 'Phòng học thông thường'),
('Phòng máy tính', 'Phòng có máy tính thực hành'),
('Phòng thực hành', 'Phòng thực hành, thí nghiệm'),
('Hội trường', 'Sức chứa lớn, tổ chức sự kiện');

-- 1. Thêm phòng demo (bỏ qua nếu đã có mã phòng)
INSERT IGNORE INTO rooms (room_code, name, capacity, location, status, room_type_id) VALUES
('TL-101', 'Thủy Lợi-101', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-102', 'Thủy Lợi-102', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-103', 'Thủy Lợi-103', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-104', 'Thủy Lợi-104', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-105', 'Thủy Lợi-105', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-106', 'Thủy Lợi-106', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-107', 'Thủy Lợi-107', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-201', 'Thủy Lợi-201', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-202', 'Thủy Lợi-202', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-203', 'Thủy Lợi-203', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-204', 'Thủy Lợi-204', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-205', 'Thủy Lợi-205', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-206', 'Thủy Lợi-206', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-207', 'Thủy Lợi-207', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-301', 'Thủy Lợi-301', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-302', 'Thủy Lợi-302', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-303', 'Thủy Lợi-303', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-304', 'Thủy Lợi-304', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-305', 'Thủy Lợi-305', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-306', 'Thủy Lợi-306', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-307', 'Thủy Lợi-307', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-401', 'Thủy Lợi-401', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-402', 'Thủy Lợi-402', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-403', 'Thủy Lợi-403', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-404', 'Thủy Lợi-404', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-405', 'Thủy Lợi-405', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-406', 'Thủy Lợi-406', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-407', 'Thủy Lợi-407', 30, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Phòng học lý thuyết')),
('TL-HT-T4', 'Thủy Lợi-HT-T4', 100, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Hội trường')),
('TL-HT-T5', 'Thủy Lợi-HT-T5', 100, 'Thủy Lợi', 'ACTIVE', (SELECT id FROM room_types WHERE name = 'Hội trường'));

-- 2. Xóa lượt đặt cũ để dữ liệu demo sạch
DELETE FROM bookings;

-- 3. Lượt đặt demo dùng ngày tương đối để lịch luôn có dữ liệu sắp tới
SET @sv = (SELECT id FROM users WHERE username = 'sinhvien');   
SET @gv = (SELECT id FROM users WHERE username = 'giangvien');

INSERT INTO bookings (room_id, user_id, booking_date, start_time, end_time, purpose, status, created_at) VALUES
((SELECT id FROM rooms WHERE room_code='TL-101'), @gv, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '07:00:00', '09:00:00', 'Day lop Lap trinh Java', 'APPROVED', NOW()),
((SELECT id FROM rooms WHERE room_code='TL-101'), @gv, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:00:00', '11:00:00', 'Day lop Co so du lieu', 'APPROVED', NOW()),
((SELECT id FROM rooms WHERE room_code='TL-102'), @gv, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '13:00:00', '15:00:00', 'Day lop Mang may tinh', 'APPROVED', NOW()),
((SELECT id FROM rooms WHERE room_code='TL-201'), @sv, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '08:00:00', '10:00:00', 'Hoc nhom do an', 'PENDING', NOW()),
((SELECT id FROM rooms WHERE room_code='TL-HT-T4'), @sv, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '14:00:00', '17:00:00', 'Sinh hoat cau lac bo', 'PENDING', NOW()),
((SELECT id FROM rooms WHERE room_code='TL-301'), @sv, DATE_ADD(CURDATE(), INTERVAL 3 DAY), '07:00:00', '09:00:00', 'On thi', 'REJECTED', NOW()),
((SELECT id FROM rooms WHERE room_code='TL-101'), @sv, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '09:00:00', '11:00:00', 'Hop nhom', 'CANCELLED', NOW()),
((SELECT id FROM rooms WHERE room_code='TL-202'), @gv, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '13:00:00', '16:00:00', 'Thuc hanh lap trinh', 'APPROVED', NOW());

SELECT status, COUNT(*) AS so_luot FROM bookings GROUP BY status;
