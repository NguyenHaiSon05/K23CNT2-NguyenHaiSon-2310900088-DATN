package vn.edu.nguyentrai.rooms.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// ROOMS-DATA: USER - ánh xạ tài khoản, vai trò và trạng thái người dùng.
// ROOMS-FEATURE: LOGIN, USER_MANAGEMENT, BOOKING_CREATE.
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(nullable = false, length = 100)
    private String password;   // lưu dạng đã mã hóa BCrypt

    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "token_version", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long tokenVersion = 0;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;
}
