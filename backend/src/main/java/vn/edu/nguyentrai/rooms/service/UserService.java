package vn.edu.nguyentrai.rooms.service;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.dto.UserRequest;
import vn.edu.nguyentrai.rooms.dto.UserResponse;
import vn.edu.nguyentrai.rooms.entity.Role;
import vn.edu.nguyentrai.rooms.entity.User;
import vn.edu.nguyentrai.rooms.repository.RoleRepository;
import vn.edu.nguyentrai.rooms.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, RoleRepository roleRepository,
                       AuditService auditService, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.auditService = auditService;
        this.passwordEncoder = passwordEncoder;
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - lấy danh sách tài khoản.
    @Transactional(readOnly = true)
    public List<UserResponse> getAll() {
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - tạo tài khoản và mã hóa mật khẩu.
    @Transactional
    public UserResponse create(UserRequest request, String actorUsername) {
        if (request.getPassword() == null || request.getPassword().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu phải từ 6 ký tự");
        }

        String username = request.getUsername().trim();
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên đăng nhập đã được sử dụng");
        }

        Role role = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vai trò không tồn tại"));

        User user = new User();
        user.setUsername(username);
        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().trim());
        user.setRole(role);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        User saved = userRepository.save(user);
        auditService.log(actorUsername, "USER_CREATE", "Tạo tài khoản " + saved.getUsername());
        return UserResponse.from(saved);
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - sửa tài khoản, gồm tên đăng nhập, email và vai trò.
    @Transactional
    public UserResponse update(Long id, UserRequest request, String actorUsername) {
        User user = findUser(id);
        String username = request.getUsername().trim();
        if (userRepository.existsByUsernameIgnoreCaseAndIdNot(username, id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên đăng nhập đã được sử dụng");
        }

        Role role = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vai trò không tồn tại"));

        String oldUsername = user.getUsername();
        boolean usernameChanged = !oldUsername.equals(username);
        boolean credentialsChanged = usernameChanged
                || !user.getEmail().equals(request.getEmail().trim())
                || !user.getRole().getName().equals(role.getName());
        user.setUsername(username);
        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().trim());
        user.setRole(role);
        if (credentialsChanged) {
            user.setTokenVersion(user.getTokenVersion() + 1);
        }

        User saved = userRepository.save(user);
        String auditDetail = usernameChanged
                ? "Đổi tên đăng nhập " + oldUsername + " thành " + saved.getUsername()
                : "Cập nhật tài khoản " + saved.getUsername();
        auditService.log(actorUsername, "USER_UPDATE", auditDetail);
        return UserResponse.from(saved);
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - đổi trạng thái khóa của tài khoản.
    @Transactional
    public UserResponse toggleActive(Long id, String actorUsername) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));

        if (user.getUsername().equals(actorUsername)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Không thể khóa chính tài khoản đang đăng nhập");
        }

        user.setActive(!user.isActive());
        user.setTokenVersion(user.getTokenVersion() + 1);
        User saved = userRepository.save(user);
        auditService.log(actorUsername, saved.isActive() ? "USER_UNLOCK" : "USER_LOCK",
                "Tài khoản " + saved.getUsername());
        return UserResponse.from(saved);
    }

    // ROOMS-FEATURE: USER_MANAGEMENT - đặt lại mật khẩu cho tài khoản.
    @Transactional
    public Map<String, String> resetPassword(Long id, String actorUsername) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));

        user.setPassword(passwordEncoder.encode("123456"));
        user.setTokenVersion(user.getTokenVersion() + 1);
        userRepository.save(user);
        auditService.log(actorUsername, "USER_RESET_PASSWORD", "Tài khoản " + user.getUsername());
        return Map.of("message", "Đã đặt lại mật khẩu về 123456");
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));
    }
}
