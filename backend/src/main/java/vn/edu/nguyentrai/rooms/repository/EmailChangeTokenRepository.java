package vn.edu.nguyentrai.rooms.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import vn.edu.nguyentrai.rooms.entity.EmailChangeToken;

// ROOMS-FEATURE: EMAIL_CHANGE - truy vấn và khóa token xác minh email.
public interface EmailChangeTokenRepository extends JpaRepository<EmailChangeToken, Long> {

    Optional<EmailChangeToken> findByUser_Id(Long userId);

    Optional<EmailChangeToken> findByTokenHash(String tokenHash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select token from EmailChangeToken token where token.tokenHash = :tokenHash")
    Optional<EmailChangeToken> findByTokenHashForUpdate(@Param("tokenHash") String tokenHash);
}
