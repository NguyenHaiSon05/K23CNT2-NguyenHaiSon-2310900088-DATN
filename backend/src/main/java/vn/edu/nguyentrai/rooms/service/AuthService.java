package vn.edu.nguyentrai.rooms.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.edu.nguyentrai.rooms.dto.LoginRequest;
import vn.edu.nguyentrai.rooms.dto.LoginResponse;
import vn.edu.nguyentrai.rooms.entity.User;
import vn.edu.nguyentrai.rooms.repository.UserRepository;
import vn.edu.nguyentrai.rooms.security.JwtUtil;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuditService auditService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil, AuditService auditService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.auditService = auditService;
    }

    @Transactional
    // ROOMS-FEATURE: LOGIN - kiểm tra tài khoản và tạo phản hồi đăng nhập.
    public Optional<LoginResponse> login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername()).orElse(null);
        if (user == null || !user.isActive()
                || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return Optional.empty();
        }

        String role = user.getRole().getName();
        String token = jwtUtil.generateToken(user.getUsername(), role, user.getTokenVersion());
        auditService.log(user.getUsername(), "LOGIN", "Đăng nhập thành công");
        return Optional.of(new LoginResponse(token, user.getUsername(), user.getFullName(), role));
    }
}
