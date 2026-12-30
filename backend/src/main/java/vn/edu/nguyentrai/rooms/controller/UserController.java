package vn.edu.nguyentrai.rooms.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import vn.edu.nguyentrai.rooms.dto.UserRequest;
import vn.edu.nguyentrai.rooms.dto.UserResponse;
import vn.edu.nguyentrai.rooms.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - liệt kê tài khoản để quản trị.
    @GetMapping
    public List<UserResponse> getAll() {
        return userService.getAll();
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - tạo tài khoản.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@Valid @RequestBody UserRequest req, Authentication auth) {
        return userService.create(req, auth.getName());
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - cập nhật thông tin tài khoản.
    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserRequest req, Authentication auth) {
        return userService.update(id, req, auth.getName());
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - khóa hoặc mở khóa tài khoản.
    @PutMapping("/{id}/toggle-active")
    public UserResponse toggleActive(@PathVariable Long id, Authentication auth) {
        return userService.toggleActive(id, auth.getName());
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - quản trị viên đặt lại mật khẩu tài khoản.
    @PutMapping("/{id}/reset-password")
    public Map<String, String> resetPassword(@PathVariable Long id, Authentication auth) {
        return userService.resetPassword(id, auth.getName());
    }
}
