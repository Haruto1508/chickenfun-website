package com.chickenfun.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SendOtpRequestDto {
    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^(0|\\+84)[3|5|7|8|9][0-9]{8}$", message = "Số điện thoại Việt Nam không hợp lệ")
    private String phone;

    private String name;

    /**
     * Mục đích gửi OTP: "REGISTER" (Đăng ký) | "LOGIN" (Đăng nhập) | null (Tự do)
     */
    private String type;
}
