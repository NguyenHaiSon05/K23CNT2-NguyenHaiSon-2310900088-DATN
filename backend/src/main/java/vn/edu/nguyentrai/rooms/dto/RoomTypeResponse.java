package vn.edu.nguyentrai.rooms.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import vn.edu.nguyentrai.rooms.entity.RoomType;

@Getter
@AllArgsConstructor
public class RoomTypeResponse {
    private Long id;
    private String name;
    private String description;

    public static RoomTypeResponse from(RoomType roomType) {
        return new RoomTypeResponse(roomType.getId(), roomType.getName(), roomType.getDescription());
    }
}
