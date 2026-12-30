package vn.edu.nguyentrai.rooms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import vn.edu.nguyentrai.rooms.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    // ROOMS-FEATURE: NOTIFICATIONS - truy vấn thông báo mới nhất và số chưa đọc.
    List<Notification> findTop50ByUserUsernameOrderByCreatedAtDesc(String username);
    long countByUserUsernameAndSeenFalse(String username);

    @Modifying
    @Query("update Notification n set n.seen = true where n.user.username = :username and n.seen = false")
    int markAllSeenByUserUsername(@Param("username") String username);
}
