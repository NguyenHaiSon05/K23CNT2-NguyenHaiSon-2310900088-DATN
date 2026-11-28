package vn.edu.nguyentrai.rooms.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import vn.edu.nguyentrai.rooms.dto.UserRequest;
import vn.edu.nguyentrai.rooms.dto.UserResponse;
import vn.edu.nguyentrai.rooms.entity.Role;
import vn.edu.nguyentrai.rooms.entity.User;
import vn.edu.nguyentrai.rooms.repository.RoleRepository;
import vn.edu.nguyentrai.rooms.repository.UserRepository;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder encoder;

    public UserController(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder encoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.encoder = encoder;
    }

    @GetMapping
    public List<UserResponse> getAll() {
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@Valid @RequestBody UserRequest req) {
        if (req.getPassword() == null || req.getPassword().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu phải từ 6 ký tự");
        }
        User u = new User();
        u.setUsername(req.getUsername().trim());
        u.setPassword(encoder.encode(req.getPassword()));
        apply(u, req);
        return UserResponse.from(userRepository.save(u));
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserRequest req) {
        User u = find(id);
        apply(u, req);
        return UserResponse.from(userRepository.save(u));
    }

    @PutMapping("/{id}/toggle-active")
    public UserResponse toggleActive(@PathVariable Long id, Authentication auth) {
        User u = find(id);
        if (u.getUsername().equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể khóa chính tài khoản đang đăng nhập");
        }
        u.setActive(!u.isActive());
        return UserResponse.from(userRepository.save(u));
    }

    @PutMapping("/{id}/reset-password")
    public Map<String, String> resetPassword(@PathVariable Long id) {
        User u = find(id);
        u.setPassword(encoder.encode("123456"));
        userRepository.save(u);
        return Map.of("message", "Đã đặt lại mật khẩu về 123456");
    }

    private User find(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));
    }

    private void apply(User u, UserRequest req) {
        Role role = roleRepository.findByName(req.getRole())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vai trò không tồn tại"));
        u.setFullName(req.getFullName().trim());
        u.setEmail(req.getEmail().trim());
        u.setRole(role);
    }
}