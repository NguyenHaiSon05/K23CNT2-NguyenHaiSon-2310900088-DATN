package vn.edu.nguyentrai.rooms.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import vn.edu.nguyentrai.rooms.entity.AuditLog;
import vn.edu.nguyentrai.rooms.repository.AuditLogRepository;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditController {

    private final AuditLogRepository repo;

    public AuditController(AuditLogRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<AuditLog> latest() {
        return repo.findTop200ByOrderByCreatedAtDesc();
    }
}