package vn.edu.nguyentrai.rooms.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EmailChangeRequest {

    @NotBlank(message = "Email mới không được để trống")
    @Email(message = "Email mới không hợp lệ")
    @Size(max = 100, message = "Email mới không được vượt quá 100 ký tự")
    private String newEmail;

    @NotBlank(message = "Vui lòng nhập mật khẩu hiện tại để xác nhận")
    private String currentPassword;
}
