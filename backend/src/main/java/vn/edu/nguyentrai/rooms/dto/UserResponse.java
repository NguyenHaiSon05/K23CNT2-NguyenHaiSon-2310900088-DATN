package vn.edu.nguyentrai.rooms.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import vn.edu.nguyentrai.rooms.entity.User;

@Getter
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private boolean active;
    private String role;

    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getUsername(), u.getFullName(),
                u.getEmail(), u.isActive(), u.getRole().getName());
    }
}