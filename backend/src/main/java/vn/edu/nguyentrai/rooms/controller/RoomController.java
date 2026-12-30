package vn.edu.nguyentrai.rooms.controller;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import vn.edu.nguyentrai.rooms.dto.RoomRequest;
import vn.edu.nguyentrai.rooms.dto.RoomResponse;
import vn.edu.nguyentrai.rooms.service.RoomService;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    // ROOMS-FEATURE: ROOM_SEARCH - lấy danh sách phòng theo các bộ lọc.
    @GetMapping
    public List<RoomResponse> getAll(@RequestParam(required = false) Integer minCapacity,
                                     @RequestParam(required = false) Long roomTypeId,
                                     @RequestParam(required = false) Long equipmentId) {
        return roomService.findAll(minCapacity, roomTypeId, equipmentId).stream()
                .map(RoomResponse::from).toList();
    }

    // ROOMS-FEATURE: ROOM_SEARCH - tìm phòng trống theo ngày và khung giờ.
    @GetMapping("/available")
    public List<RoomResponse> available(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime end) {
        return roomService.findAvailable(date, start, end).stream()
                .map(RoomResponse::from).toList();
    }

    @GetMapping("/{id}")
    public RoomResponse getOne(@PathVariable Long id) {
        return RoomResponse.from(roomService.findOne(id));
    }

    // ROOMS-FEATURE: ROOM_MANAGEMENT - tạo phòng.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomResponse create(@Valid @RequestBody RoomRequest req, Authentication auth) {
        return RoomResponse.from(roomService.create(req, auth.getName()));
    }

    // ROOMS-FEATURE: ROOM_MANAGEMENT - cập nhật phòng.
    @PutMapping("/{id}")
    public RoomResponse update(@PathVariable Long id, @Valid @RequestBody RoomRequest req, Authentication auth) {
        return RoomResponse.from(roomService.update(id, req, auth.getName()));
    }

    // ROOMS-FEATURE: ROOM_MANAGEMENT - xóa phòng.
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        roomService.delete(id, auth.getName());
    }
}
