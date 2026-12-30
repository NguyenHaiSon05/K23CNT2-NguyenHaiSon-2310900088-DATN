package vn.edu.nguyentrai.rooms.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.dto.EquipmentResponse;
import vn.edu.nguyentrai.rooms.entity.Equipment;
import vn.edu.nguyentrai.rooms.repository.EquipmentRepository;

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;

    public EquipmentService(EquipmentRepository equipmentRepository) {
        this.equipmentRepository = equipmentRepository;
    }

    // ROOMS-FEATURE: ROOM_CATALOG - đọc danh mục thiết bị.
    @Transactional(readOnly = true)
    public List<EquipmentResponse> getAll() {
        return equipmentRepository.findAll().stream().map(EquipmentResponse::from).toList();
    }

    // ROOMS-FEATURE: ROOM_CATALOG - thêm thiết bị mới.
    @Transactional
    public EquipmentResponse create(Equipment request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên thiết bị không được để trống");
        }

        Equipment equipment = new Equipment();
        equipment.setName(request.getName().trim());
        return EquipmentResponse.from(equipmentRepository.save(equipment));
    }

    // ROOMS-FEATURE: ROOM_CATALOG - xóa thiết bị.
    @Transactional
    public void delete(Long id) {
        equipmentRepository.deleteById(id);
    }
}
