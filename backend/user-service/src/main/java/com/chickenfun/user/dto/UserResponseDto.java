package com.chickenfun.user.dto;

import lombok.*;

import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponseDto {
    private Long id; // Internal ID
    private String publicId; // Public ID exposed externally
    private String googleId;
    private String email;
    private String name;
    private String avatarUrl;
    private Integer points;
    private String phone;
    private String address;
    private String role;
    private OffsetDateTime createdAt;
}
