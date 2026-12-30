package vn.edu.nguyentrai.rooms.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import vn.edu.nguyentrai.rooms.dto.ForgotPasswordRequest;
import vn.edu.nguyentrai.rooms.dto.LoginRequest;
import vn.edu.nguyentrai.rooms.dto.LoginResponse;
import vn.edu.nguyentrai.rooms.dto.ResetPasswordRequest;
import vn.edu.nguyentrai.rooms.dto.VerifyEmailChangeRequest;
import vn.edu.nguyentrai.rooms.service.AuthService;
import vn.edu.nguyentrai.rooms.service.EmailChangeService;
import vn.edu.nguyentrai.rooms.service.PasswordResetService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;
    private final EmailChangeService emailChangeService;

    public AuthController(AuthService authService, PasswordResetService passwordResetService,
                          EmailChangeService emailChangeService) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
        this.emailChangeService = emailChangeService;
    }

    // ROOMS-FEATURE: LOGIN - tiếp nhận thông tin đăng nhập.
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        var result = authService.login(request);
        if (result.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Sai tên đăng nhập hoặc mật khẩu");
        }
        return ResponseEntity.ok(result.get());
    }

    // ROOMS-FEATURE: PASSWORD_RESET - tiếp nhận yêu cầu khôi phục mật khẩu.
    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.requestReset(request.getEmail());
        return Map.of("message", "Nếu email được đăng ký, hướng dẫn khôi phục mật khẩu sẽ được gửi đến địa chỉ đó.");
    }

    // ROOMS-FEATURE: PASSWORD_RESET - xác nhận đặt mật khẩu mới.
    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request);
        return Map.of("message", "Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.");
    }

    // ROOMS-FEATURE: EMAIL_CHANGE - xác nhận đổi email bằng token.
    @PostMapping("/verify-email-change")
    public Map<String, String> verifyEmailChange(@Valid @RequestBody VerifyEmailChangeRequest request) {
        emailChangeService.verifyChange(request.getToken());
        return Map.of("message", "Email khôi phục đã được thay đổi. Vui lòng đăng nhập lại.");
    }
}
