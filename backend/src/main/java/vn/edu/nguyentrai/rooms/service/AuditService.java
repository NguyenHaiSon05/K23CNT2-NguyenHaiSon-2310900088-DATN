package vn.edu.nguyentrai.rooms.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.edu.nguyentrai.rooms.entity.AuditLog;
import vn.edu.nguyentrai.rooms.repository.AuditLogRepository;

@Service
public class AuditService {

    private final AuditLogRepository repo;

    public AuditService(AuditLogRepository repo) {
        this.repo = repo;
    }

    public void log(String username, String action, String detail) {
        AuditLog l = new AuditLog();
        l.setUsername(username);
        l.setAction(action);
        l.setDetail(detail);
        repo.save(l);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> latest() {
        return repo.findTop200ByOrderByCreatedAtDesc();
    }
}
