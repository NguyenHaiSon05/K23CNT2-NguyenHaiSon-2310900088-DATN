package vn.edu.nguyentrai.rooms.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.nguyentrai.rooms.entity.Equipment;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
}