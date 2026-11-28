package com.chickenfun.user.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SendOtpResponseDto {
    private String phone;
    private int cooldownSeconds;
    private int expiresInSeconds;
    private String debugOtp;
    private String message;
}
