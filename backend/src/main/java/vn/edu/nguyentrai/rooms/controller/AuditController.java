package vn.edu.nguyentrai.rooms.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import vn.edu.nguyentrai.rooms.dto.AuditLogResponse;
import vn.edu.nguyentrai.rooms.service.AuditService;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditController {

    private final AuditService auditService;

    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    // ROOMS-FEATURE: AUDIT_LOG - API lấy nhật ký hoạt động mới nhất.
    @GetMapping
    public List<AuditLogResponse> latest() {
        return auditService.latest().stream()
                .map(AuditLogResponse::from).toList();
    }
}
