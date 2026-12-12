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

    @GetMapping
    public List<UserResponse> getAll() {
        return userService.getAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@Valid @RequestBody UserRequest req, Authentication auth) {
        return userService.create(req, auth.getName());
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserRequest req, Authentication auth) {
        return userService.update(id, req, auth.getName());
    }

    @PutMapping("/{id}/toggle-active")
    public UserResponse toggleActive(@PathVariable Long id, Authentication auth) {
        return userService.toggleActive(id, auth.getName());
    }

    @PutMapping("/{id}/reset-password")
    public Map<String, String> resetPassword(@PathVariable Long id, Authentication auth) {
        return userService.resetPassword(id, auth.getName());
    }
}
