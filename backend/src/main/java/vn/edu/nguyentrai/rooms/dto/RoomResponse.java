package vn.edu.nguyentrai.rooms.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import vn.edu.nguyentrai.rooms.entity.Room;
import vn.edu.nguyentrai.rooms.entity.RoomType;

@Getter
@AllArgsConstructor
public class RoomResponse {

    private Long id;
    private String roomCode;
    private String name;
    private Integer capacity;
    private String location;
    private String status;
    private RoomTypeInfo roomType;
    private List<EquipmentInfo> equipment;

    public static RoomResponse from(Room room) {
        RoomType roomType = room.getRoomType();
        RoomTypeInfo roomTypeInfo = roomType == null ? null
                : new RoomTypeInfo(roomType.getId(), roomType.getName(), roomType.getDescription());
        List<EquipmentInfo> equipmentInfo = room.getEquipment().stream()
                .map(equipment -> new EquipmentInfo(equipment.getId(), equipment.getName()))
                .toList();

        return new RoomResponse(room.getId(), room.getRoomCode(), room.getName(), room.getCapacity(),
                room.getLocation(), room.getStatus(), roomTypeInfo, equipmentInfo);
    }

    @Getter
    @AllArgsConstructor
    public static class RoomTypeInfo {
        private Long id;
        private String name;
        private String description;
    }

    @Getter
    @AllArgsConstructor
    public static class EquipmentInfo {
        private Long id;
        private String name;
    }
}
