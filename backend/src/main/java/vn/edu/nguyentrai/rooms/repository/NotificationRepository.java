package vn.edu.nguyentrai.rooms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import vn.edu.nguyentrai.rooms.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findTop50ByUserUsernameOrderByCreatedAtDesc(String username);
    long countByUserUsernameAndSeenFalse(String username);
}