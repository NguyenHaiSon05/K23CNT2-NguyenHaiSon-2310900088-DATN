package vn.edu.nguyentrai.rooms.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.dto.ResetPasswordRequest;
import vn.edu.nguyentrai.rooms.entity.PasswordResetToken;
import vn.edu.nguyentrai.rooms.entity.User;
import vn.edu.nguyentrai.rooms.repository.PasswordResetTokenRepository;
import vn.edu.nguyentrai.rooms.repository.UserRepository;

@Service
public class PasswordResetService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int TOKEN_BYTES = 32;
    private static final int TOKEN_LIFETIME_MINUTES = 30;
    private static final int REQUEST_COOLDOWN_SECONDS = 60;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final AuditService auditService;
    private final String frontendUrl;

    public PasswordResetService(UserRepository userRepository,
                                PasswordResetTokenRepository tokenRepository,
                                PasswordEncoder passwordEncoder,
                                EmailService emailService,
                                AuditService auditService,
                                @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.auditService = auditService;
        this.frontendUrl = frontendUrl;
    }

    @Async
    // ROOMS-FEATURE: PASSWORD_RESET - tạo token khôi phục và gửi liên kết qua email.
    @Transactional
    public void requestReset(String email) {
        User user = userRepository.findByEmailForPasswordReset(email.trim().toLowerCase(Locale.ROOT))
                .orElse(null);
        if (user == null || !user.isActive()) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        PasswordResetToken resetToken = tokenRepository.findByUser_Id(user.getId())
                .orElseGet(PasswordResetToken::new);
        if (resetToken.getCreatedAt() != null
                && resetToken.getCreatedAt().isAfter(now.minusSeconds(REQUEST_COOLDOWN_SECONDS))) {
            return;
        }

        byte[] randomBytes = new byte[TOKEN_BYTES];
        SECURE_RANDOM.nextBytes(randomBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        resetToken.setUser(user);
        resetToken.setTokenHash(hashToken(rawToken));
        resetToken.setCreatedAt(now);
        resetToken.setExpiresAt(now.plusMinutes(TOKEN_LIFETIME_MINUTES));
        resetToken.setUsedAt(null);
        resetToken.setUserTokenVersion(user.getTokenVersion());
        tokenRepository.save(resetToken);

        String resetUrl = frontendUrl.replaceAll("/+$", "") + "/reset-password?token=" + rawToken;
        afterCommit(() -> emailService.sendPasswordResetLink(user.getEmail(), user.getFullName(), resetUrl));
    }

    // ROOMS-FEATURE: PASSWORD_RESET - kiểm tra token rồi cập nhật mật khẩu mới.
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu xác nhận không khớp");
        }

        String tokenHash = hashToken(request.getToken());
        PasswordResetToken candidate = tokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(this::invalidToken);
        User user = userRepository.findByIdForPasswordReset(candidate.getUser().getId())
                .orElseThrow(this::invalidToken);
        PasswordResetToken resetToken = tokenRepository.findByTokenHashForUpdate(tokenHash)
                .orElseThrow(this::invalidToken);
        LocalDateTime now = LocalDateTime.now();

        if (resetToken.getUsedAt() != null
                || resetToken.getExpiresAt() == null
                || !resetToken.getExpiresAt().isAfter(now)
                || !user.isActive()
                || resetToken.getUserTokenVersion() != user.getTokenVersion()) {
            throw invalidToken();
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setTokenVersion(user.getTokenVersion() + 1);
        resetToken.setUsedAt(now);
        userRepository.save(user);
        tokenRepository.save(resetToken);
        auditService.log(user.getUsername(), "PASSWORD_RESET", "Khôi phục mật khẩu qua email");
        afterCommit(() -> emailService.sendPasswordResetConfirmation(user.getEmail(), user.getFullName()));
    }

    private void afterCommit(Runnable action) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            action.run();
            return;
        }

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                action.run();
            }
        });
    }

    private String hashToken(String rawToken) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Không hỗ trợ SHA-256", e);
        }
    }

    private ResponseStatusException invalidToken() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Liên kết khôi phục không hợp lệ, đã hết hạn hoặc đã được sử dụng");
    }
}
