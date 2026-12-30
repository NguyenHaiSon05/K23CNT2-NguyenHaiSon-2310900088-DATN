package vn.edu.nguyentrai.rooms.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import vn.edu.nguyentrai.rooms.dto.RoomTypeResponse;
import vn.edu.nguyentrai.rooms.entity.RoomType;
import vn.edu.nguyentrai.rooms.service.RoomTypeService;

@RestController
@RequestMapping("/api/room-types")
public class RoomTypeController {

    private final RoomTypeService roomTypeService;

    public RoomTypeController(RoomTypeService roomTypeService) {
        this.roomTypeService = roomTypeService;
    }

    // ROOMS-FEATURE: ROOM_CATALOG - lấy danh mục loại phòng.
    @GetMapping
    public List<RoomTypeResponse> getAll() {
        return roomTypeService.getAll();
    }

    // ROOMS-FEATURE: ROOM_CATALOG - thêm loại phòng.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomTypeResponse create(@RequestBody RoomType request) {
        return roomTypeService.create(request);
    }

    // ROOMS-FEATURE: ROOM_CATALOG - cập nhật loại phòng.
    @PutMapping("/{id}")
    public RoomTypeResponse update(@PathVariable Long id, @RequestBody RoomType request) {
        return roomTypeService.update(id, request);
    }

    // ROOMS-FEATURE: ROOM_CATALOG - xóa loại phòng.
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        roomTypeService.delete(id);
    }
}
