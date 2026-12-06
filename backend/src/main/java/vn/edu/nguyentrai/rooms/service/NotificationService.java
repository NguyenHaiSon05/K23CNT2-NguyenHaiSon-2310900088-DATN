package vn.edu.nguyentrai.rooms.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.entity.Notification;
import vn.edu.nguyentrai.rooms.entity.User;
import vn.edu.nguyentrai.rooms.repository.NotificationRepository;

@Service
public class NotificationService {

    private final NotificationRepository repo;

    public NotificationService(NotificationRepository repo) {
        this.repo = repo;
    }

    public void notify(User user, String message) {
        Notification n = new Notification();
        n.setUser(user);
        n.setMessage(message);
        repo.save(n);
    }

    @Transactional(readOnly = true)
    public List<Notification> mine(String username) {
        return repo.findTop50ByUserUsernameOrderByCreatedAtDesc(username);
    }

    @Transactional(readOnly = true)
    public long unreadCount(String username) {
        return repo.countByUserUsernameAndSeenFalse(username);
    }

    @Transactional
    public void markRead(Long id, String username) {
        Notification n = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thông báo"));
        if (!n.getUser().getUsername().equals(username)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không phải thông báo của bạn");
        }
        n.setSeen(true);
        repo.save(n);
    }

    @Transactional
    public void markAllRead(String username) {
        List<Notification> list = repo.findTop50ByUserUsernameOrderByCreatedAtDesc(username);
        list.forEach(n -> n.setSeen(true));
        repo.saveAll(list);
    }
}