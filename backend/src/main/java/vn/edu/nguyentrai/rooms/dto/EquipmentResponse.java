package vn.edu.nguyentrai.rooms.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import vn.edu.nguyentrai.rooms.entity.Equipment;

@Getter
@AllArgsConstructor
public class EquipmentResponse {
    private Long id;
    private String name;

    public static EquipmentResponse from(Equipment equipment) {
        return new EquipmentResponse(equipment.getId(), equipment.getName());
    }
}
