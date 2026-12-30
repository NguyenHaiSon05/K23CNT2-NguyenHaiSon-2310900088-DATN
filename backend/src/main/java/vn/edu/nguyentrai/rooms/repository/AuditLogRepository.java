package vn.edu.nguyentrai.rooms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import vn.edu.nguyentrai.rooms.entity.AuditLog;

// ROOMS-FEATURE: AUDIT_LOG - truy vấn nhật ký hoạt động gần nhất.
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findTop200ByOrderByCreatedAtDesc();
}
