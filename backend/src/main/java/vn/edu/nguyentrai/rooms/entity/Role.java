package vn.edu.nguyentrai.rooms.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// ROOMS-DATA: ROLE - ánh xạ các vai trò được gán cho tài khoản.
// ROOMS-FEATURE: LOGIN, USER_MANAGEMENT, AUTHORIZATION.
@Entity
@Table(name = "roles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String name;   // STUDENT, LECTURER, ROOM_MANAGER, ADMIN
}
