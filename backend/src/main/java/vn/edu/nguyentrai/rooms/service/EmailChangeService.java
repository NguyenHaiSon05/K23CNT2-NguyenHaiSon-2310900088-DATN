package vn.edu.nguyentrai.rooms.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.dto.EmailChangeRequest;
import vn.edu.nguyentrai.rooms.entity.EmailChangeToken;
import vn.edu.nguyentrai.rooms.entity.User;
import vn.edu.nguyentrai.rooms.repository.EmailChangeTokenRepository;
import vn.edu.nguyentrai.rooms.repository.UserRepository;

@Service
public class EmailChangeService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int TOKEN_BYTES = 32;
    private static final int TOKEN_LIFETIME_MINUTES = 30;
    private static final int REQUEST_COOLDOWN_SECONDS = 60;

    private final UserRepository userRepository;
    private final EmailChangeTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final AuditService auditService;
    private final String frontendUrl;

    public EmailChangeService(UserRepository userRepository,
                              EmailChangeTokenRepository tokenRepository,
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

    // ROOMS-FEATURE: EMAIL_CHANGE - gửi liên kết xác nhận đến email mới.
    @Transactional
    public void requestChange(String username, EmailChangeRequest request) {
        User user = userRepository.findByUsernameForEmailChange(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không đúng");
        }

        String newEmail = request.getNewEmail().trim();
        if (user.getEmail().equalsIgnoreCase(newEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email mới giống email hiện tại");
        }
        if (userRepository.existsByEmailIgnoreCase(newEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email này đã được liên kết với tài khoản khác");
        }

        LocalDateTime now = LocalDateTime.now();
        EmailChangeToken token = tokenRepository.findByUser_Id(user.getId())
                .orElseGet(EmailChangeToken::new);
        if (token.getCreatedAt() != null
                && token.getCreatedAt().isAfter(now.minusSeconds(REQUEST_COOLDOWN_SECONDS))) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Vui lòng đợi 1 phút trước khi gửi yêu cầu đổi email khác");
        }

        byte[] randomBytes = new byte[TOKEN_BYTES];
        SECURE_RANDOM.nextBytes(randomBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        token.setUser(user);
        token.setPendingEmail(newEmail);
        token.setTokenHash(hashToken(rawToken));
        token.setCreatedAt(now);
        token.setExpiresAt(now.plusMinutes(TOKEN_LIFETIME_MINUTES));
        token.setUsedAt(null);
        token.setUserTokenVersion(user.getTokenVersion());
        tokenRepository.save(token);

        String verificationUrl = frontendUrl.replaceAll("/+$", "")
                + "/verify-email-change?token=" + rawToken;
        afterCommit(() -> emailService.sendEmailChangeVerification(newEmail, user.getFullName(), verificationUrl));
    }

    // ROOMS-FEATURE: EMAIL_CHANGE - xác thực token và hoàn tất cập nhật email.
    @Transactional
    public void verifyChange(String rawToken) {
        String tokenHash = hashToken(rawToken);
        EmailChangeToken candidate = tokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(this::invalidToken);
        User user = userRepository.findByIdForEmailChange(candidate.getUser().getId())
                .orElseThrow(this::invalidToken);
        EmailChangeToken token = tokenRepository.findByTokenHashForUpdate(tokenHash)
                .orElseThrow(this::invalidToken);
        LocalDateTime now = LocalDateTime.now();

        if (token.getUsedAt() != null
                || token.getExpiresAt() == null
                || !token.getExpiresAt().isAfter(now)
                || !user.isActive()
                || token.getUserTokenVersion() != user.getTokenVersion()) {
            throw invalidToken();
        }

        String newEmail = token.getPendingEmail();
        if (userRepository.existsByEmailIgnoreCase(newEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Email này đã được liên kết với tài khoản khác");
        }

        String oldEmail = user.getEmail();
        user.setEmail(newEmail);
        user.setTokenVersion(user.getTokenVersion() + 1);
        token.setUsedAt(now);
        userRepository.save(user);
        tokenRepository.save(token);
        auditService.log(user.getUsername(), "EMAIL_CHANGE", "Đổi email khôi phục");
        afterCommit(() -> emailService.sendEmailChangedNotice(oldEmail, user.getFullName()));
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
                "Liên kết xác minh không hợp lệ, đã hết hạn hoặc đã được sử dụng");
    }
}
