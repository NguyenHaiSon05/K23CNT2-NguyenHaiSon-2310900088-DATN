package vn.edu.nguyentrai.rooms.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.dto.RoomRequest;
import vn.edu.nguyentrai.rooms.entity.BookingStatus;
import vn.edu.nguyentrai.rooms.entity.Equipment;
import vn.edu.nguyentrai.rooms.entity.Room;
import vn.edu.nguyentrai.rooms.entity.RoomType;
import vn.edu.nguyentrai.rooms.repository.EquipmentRepository;
import vn.edu.nguyentrai.rooms.repository.RoomRepository;
import vn.edu.nguyentrai.rooms.repository.RoomTypeRepository;

@Service
public class RoomService {

    private static final List<BookingStatus> HOLDING = List.of(BookingStatus.PENDING, BookingStatus.APPROVED);

    private final RoomRepository roomRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final EquipmentRepository equipmentRepository;
    private final AuditService auditService;

    public RoomService(RoomRepository roomRepository, RoomTypeRepository roomTypeRepository,
                       EquipmentRepository equipmentRepository, AuditService auditService) {
        this.roomRepository = roomRepository;
        this.roomTypeRepository = roomTypeRepository;
        this.equipmentRepository = equipmentRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    // ROOMS-FEATURE: ROOM_SEARCH - lọc danh sách phòng theo sức chứa, loại và thiết bị.
    public List<Room> findAll(Integer minCapacity, Long roomTypeId, Long equipmentId) {
        return roomRepository.findAll().stream()
                .filter(room -> minCapacity == null || room.getCapacity() >= minCapacity)
                .filter(room -> roomTypeId == null || (room.getRoomType() != null
                        && room.getRoomType().getId().equals(roomTypeId)))
                .filter(room -> equipmentId == null || room.getEquipment().stream()
                        .anyMatch(equipment -> equipment.getId().equals(equipmentId)))
                .toList();
    }

    @Transactional(readOnly = true)
    public Room findOne(Long id) {
        return findOrThrow(id);
    }

    @Transactional
    // ROOMS-FEATURE: ROOM_MANAGEMENT - tạo phòng và ghi nhật ký thao tác.
    public Room create(RoomRequest req, String username) {
        Room room = new Room();
        applyRequest(room, req);
        Room saved = roomRepository.save(room);
        auditService.log(username, "ROOM_CREATE", "Thêm phòng " + saved.getRoomCode());
        return saved;
    }

    @Transactional
    // ROOMS-FEATURE: ROOM_MANAGEMENT - cập nhật thông tin phòng.
    public Room update(Long id, RoomRequest req, String username) {
        Room room = findOrThrow(id);
        applyRequest(room, req);
        Room saved = roomRepository.save(room);
        auditService.log(username, "ROOM_UPDATE", "Sửa phòng " + saved.getRoomCode());
        return saved;
    }

    @Transactional
    // ROOMS-FEATURE: ROOM_MANAGEMENT - xóa phòng và ghi nhật ký thao tác.
    public void delete(Long id, String username) {
        Room room = findOrThrow(id);
        roomRepository.deleteById(id);
        auditService.log(username, "ROOM_DELETE", "Xóa phòng " + room.getRoomCode());
    }

    @Transactional(readOnly = true)
    // ROOMS-FEATURE: ROOM_SEARCH - loại các phòng có lịch trùng khung giờ yêu cầu.
    public List<Room> findAvailable(LocalDate date, LocalTime start, LocalTime end) {
        if (!start.isBefore(end)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }

        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể tìm phòng cho ngày đã qua");
        }
        if (date.isEqual(today) && start.isBefore(LocalTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ bắt đầu đã qua");
        }

        return roomRepository.findAvailable(date, start, end, HOLDING);
    }

    private Room findOrThrow(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng"));
    }

    private void applyRequest(Room room, RoomRequest req) {
        room.setRoomCode(req.getRoomCode().trim());
        room.setName(req.getName().trim());
        room.setCapacity(req.getCapacity());
        room.setLocation(req.getLocation());
        room.setStatus(req.getStatus());
        if (req.getRoomTypeId() != null) {
            RoomType type = roomTypeRepository.findById(req.getRoomTypeId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại phòng không tồn tại"));
            room.setRoomType(type);
        } else {
            room.setRoomType(null);
        }

        List<Long> equipmentIds = req.getEquipmentIds() == null ? List.of()
                : req.getEquipmentIds().stream().distinct().toList();
        if (equipmentIds.stream().anyMatch(id -> id == null)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã thiết bị không hợp lệ");
        }
        List<Equipment> equipment = equipmentRepository.findAllById(equipmentIds);
        if (equipment.size() != equipmentIds.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Một hoặc nhiều thiết bị không tồn tại");
        }

        room.getEquipment().clear();
        room.getEquipment().addAll(equipment);
    }
}
