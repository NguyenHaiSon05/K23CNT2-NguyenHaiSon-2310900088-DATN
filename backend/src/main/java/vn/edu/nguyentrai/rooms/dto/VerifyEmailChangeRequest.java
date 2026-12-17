package vn.edu.nguyentrai.rooms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VerifyEmailChangeRequest {

    @NotBlank(message = "Mã xác minh không được để trống")
    private String token;
}
