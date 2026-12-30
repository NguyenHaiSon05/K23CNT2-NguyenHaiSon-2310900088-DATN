package vn.edu.nguyentrai.rooms.controller;

import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import vn.edu.nguyentrai.rooms.dto.ChangePasswordRequest;
import vn.edu.nguyentrai.rooms.dto.EmailChangeRequest;
import vn.edu.nguyentrai.rooms.dto.UserResponse;
import vn.edu.nguyentrai.rooms.service.AccountService;
import vn.edu.nguyentrai.rooms.service.EmailChangeService;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final AccountService accountService;
    private final EmailChangeService emailChangeService;

    public AccountController(AccountService accountService, EmailChangeService emailChangeService) {
        this.accountService = accountService;
        this.emailChangeService = emailChangeService;
    }

    // ROOMS-FEATURE: ACCOUNT_PROFILE - lấy hồ sơ tài khoản đang đăng nhập.
    @GetMapping("/me")
    public UserResponse getProfile(Authentication auth) {
        return accountService.getProfile(auth.getName());
    }

    // ROOMS-FEATURE: EMAIL_CHANGE - nhận yêu cầu đổi email của tài khoản hiện tại.
    @PostMapping("/email-change/request")
    public Map<String, String> requestEmailChange(@Valid @RequestBody EmailChangeRequest req,
                                                   Authentication auth) {
        emailChangeService.requestChange(auth.getName(), req);
        return Map.of("message", "Liên kết xác minh đã được gửi đến email mới. Email hiện tại chưa đổi.");
    }

    // ROOMS-FEATURE: ACCOUNT_PASSWORD - nhận yêu cầu đổi mật khẩu khi đã đăng nhập.
    @PutMapping("/change-password")
    public Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest req, Authentication auth) {
        accountService.changePassword(auth.getName(), req);
        return Map.of("message", "Đổi mật khẩu thành công");
    }
}
