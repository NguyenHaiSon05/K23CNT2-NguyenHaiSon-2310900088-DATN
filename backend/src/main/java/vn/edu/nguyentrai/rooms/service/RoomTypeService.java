package vn.edu.nguyentrai.rooms.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.dto.RoomTypeResponse;
import vn.edu.nguyentrai.rooms.entity.RoomType;
import vn.edu.nguyentrai.rooms.repository.RoomTypeRepository;

@Service
public class RoomTypeService {

    private final RoomTypeRepository roomTypeRepository;

    public RoomTypeService(RoomTypeRepository roomTypeRepository) {
        this.roomTypeRepository = roomTypeRepository;
    }

    // ROOMS-FEATURE: ROOM_CATALOG - đọc danh mục loại phòng.
    @Transactional(readOnly = true)
    public List<RoomTypeResponse> getAll() {
        return roomTypeRepository.findAll().stream().map(RoomTypeResponse::from).toList();
    }

    // ROOMS-FEATURE: ROOM_CATALOG - tạo loại phòng mới.
    @Transactional
    public RoomTypeResponse create(RoomType request) {
        RoomType roomType = new RoomType();
        apply(roomType, request);
        return RoomTypeResponse.from(roomTypeRepository.save(roomType));
    }

    // ROOMS-FEATURE: ROOM_CATALOG - cập nhật loại phòng.
    @Transactional
    public RoomTypeResponse update(Long id, RoomType request) {
        RoomType roomType = roomTypeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy loại phòng"));
        apply(roomType, request);
        return RoomTypeResponse.from(roomTypeRepository.save(roomType));
    }

    // ROOMS-FEATURE: ROOM_CATALOG - xóa loại phòng.
    @Transactional
    public void delete(Long id) {
        roomTypeRepository.deleteById(id);
    }

    private void apply(RoomType roomType, RoomType request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên loại phòng không được để trống");
        }
        roomType.setName(request.getName().trim());
        roomType.setDescription(request.getDescription());
    }
}
