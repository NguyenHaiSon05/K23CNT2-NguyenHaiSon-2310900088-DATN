package vn.edu.nguyentrai.rooms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChangePasswordRequest {

    @NotBlank(message = "Phải nhập mật khẩu hiện tại")
    private String oldPassword;

    @NotBlank(message = "Phải nhập mật khẩu mới")
    @Size(min = 6, message = "Mật khẩu mới phải từ 6 ký tự")
    private String newPassword;
}