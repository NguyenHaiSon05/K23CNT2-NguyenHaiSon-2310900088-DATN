package vn.edu.nguyentrai.rooms.controller;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import vn.edu.nguyentrai.rooms.dto.RoomRequest;
import vn.edu.nguyentrai.rooms.entity.BookingStatus;
import vn.edu.nguyentrai.rooms.entity.Room;
import vn.edu.nguyentrai.rooms.entity.RoomType;
import vn.edu.nguyentrai.rooms.repository.RoomRepository;
import vn.edu.nguyentrai.rooms.repository.RoomTypeRepository;
import vn.edu.nguyentrai.rooms.repository.EquipmentRepository;
import vn.edu.nguyentrai.rooms.service.AuditService;
import org.springframework.security.core.Authentication;



@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomRepository roomRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final EquipmentRepository equipmentRepository;
    private final AuditService auditService;

    public RoomController(RoomRepository roomRepository, RoomTypeRepository roomTypeRepository,
                          EquipmentRepository equipmentRepository, AuditService auditService) {
        this.roomRepository = roomRepository;
        this.roomTypeRepository = roomTypeRepository;
        this.equipmentRepository = equipmentRepository;
        this.auditService = auditService;
    }

    @GetMapping
    public List<Room> getAll(@RequestParam(required = false) Integer minCapacity,
                             @RequestParam(required = false) Long roomTypeId,
                             @RequestParam(required = false) Long equipmentId) {
        return roomRepository.findAll().stream()
                .filter(r -> minCapacity == null || r.getCapacity() >= minCapacity)
                .filter(r -> roomTypeId == null || (r.getRoomType() != null && r.getRoomType().getId().equals(roomTypeId)))
                .filter(r -> equipmentId == null || r.getEquipment().stream().anyMatch(e -> e.getId().equals(equipmentId)))
                .toList();
    }

    @GetMapping("/available")
    public List<Room> available(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime end) {
        if (!start.isBefore(end)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }
        return roomRepository.findAvailable(date, start, end,
                List.of(BookingStatus.PENDING, BookingStatus.APPROVED));
    }

    @GetMapping("/{id}")
    public Room getOne(@PathVariable Long id) {
        return findOrThrow(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Room create(@Valid @RequestBody RoomRequest req, Authentication auth) {
        Room room = new Room();
        applyRequest(room, req);
        Room saved = roomRepository.save(room);
        auditService.log(auth.getName(), "ROOM_CREATE", "Thêm phòng " + saved.getRoomCode());
        return saved;
    }

    @PutMapping("/{id}")
    public Room update(@PathVariable Long id, @Valid @RequestBody RoomRequest req, Authentication auth) {
        Room room = findOrThrow(id);
        applyRequest(room, req);
        Room saved = roomRepository.save(room);
        auditService.log(auth.getName(), "ROOM_UPDATE", "Sửa phòng " + saved.getRoomCode());
        return saved;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        Room room = findOrThrow(id);
        roomRepository.deleteById(id);
        auditService.log(auth.getName(), "ROOM_DELETE", "Xóa phòng " + room.getRoomCode());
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

        room.getEquipment().clear();
        if (req.getEquipmentIds() != null) {
            room.getEquipment().addAll(equipmentRepository.findAllById(req.getEquipmentIds()));
        }
    }
}