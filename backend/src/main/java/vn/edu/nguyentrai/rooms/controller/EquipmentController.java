package vn.edu.nguyentrai.rooms.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import vn.edu.nguyentrai.rooms.dto.EquipmentResponse;
import vn.edu.nguyentrai.rooms.entity.Equipment;
import vn.edu.nguyentrai.rooms.service.EquipmentService;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {

    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    // ROOMS-FEATURE: ROOM_CATALOG - lấy danh mục thiết bị.
    @GetMapping
    public List<EquipmentResponse> getAll() {
        return equipmentService.getAll();
    }

    // ROOMS-FEATURE: ROOM_CATALOG - thêm thiết bị.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EquipmentResponse create(@RequestBody Equipment request) {
        return equipmentService.create(request);
    }

    // ROOMS-FEATURE: ROOM_CATALOG - xóa thiết bị.
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        equipmentService.delete(id);
    }
}
