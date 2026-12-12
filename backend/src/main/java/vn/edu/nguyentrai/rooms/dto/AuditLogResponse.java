package vn.edu.nguyentrai.rooms.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import vn.edu.nguyentrai.rooms.entity.AuditLog;

@Getter
@AllArgsConstructor
public class AuditLogResponse {

    private Long id;
    private String username;
    private String action;
    private String detail;
    private LocalDateTime createdAt;

    public static AuditLogResponse from(AuditLog log) {
        return new AuditLogResponse(log.getId(), log.getUsername(), log.getAction(),
                log.getDetail(), log.getCreatedAt());
    }
}
