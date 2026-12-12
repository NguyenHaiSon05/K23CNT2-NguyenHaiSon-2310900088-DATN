package vn.edu.nguyentrai.rooms.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import vn.edu.nguyentrai.rooms.entity.Notification;

@Getter
@AllArgsConstructor
public class NotificationResponse {

    private Long id;
    private String message;
    private boolean seen;
    private LocalDateTime createdAt;

    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(notification.getId(), notification.getMessage(),
                notification.isSeen(), notification.getCreatedAt());
    }
}
