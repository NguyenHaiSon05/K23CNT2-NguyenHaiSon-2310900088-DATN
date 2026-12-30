package vn.edu.nguyentrai.rooms.controller;

import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import vn.edu.nguyentrai.rooms.dto.NotificationResponse;
import vn.edu.nguyentrai.rooms.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    // ROOMS-FEATURE: NOTIFICATIONS - lấy danh sách thông báo của tài khoản hiện tại.
    @GetMapping
    public List<NotificationResponse> mine(Authentication auth) {
        return service.mine(auth.getName()).stream()
                .map(NotificationResponse::from).toList();
    }

    // ROOMS-FEATURE: NOTIFICATIONS - trả số lượng thông báo chưa đọc cho badge trên thanh đầu trang.
    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(Authentication auth) {
        return Map.of("count", service.unreadCount(auth.getName()));
    }

    // ROOMS-FEATURE: NOTIFICATIONS - đánh dấu một thông báo đã đọc.
    @PutMapping("/{id}/read")
    public Map<String, String> read(@PathVariable Long id, Authentication auth) {
        service.markRead(id, auth.getName());
        return Map.of("message", "ok");
    }

    // ROOMS-FEATURE: NOTIFICATIONS - đánh dấu mọi thông báo của tài khoản là đã đọc.
    @PutMapping("/read-all")
    public Map<String, String> readAll(Authentication auth) {
        service.markAllRead(auth.getName());
        return Map.of("message", "ok");
    }
}
