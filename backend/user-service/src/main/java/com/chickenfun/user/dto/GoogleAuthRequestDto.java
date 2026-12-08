package com.chickenfun.user.dto;

import jakarta.validation.constraints.Email;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoogleAuthRequestDto {
    @Email(message = "Invalid email format")
    private String email;

    private String name;
    private String avatarUrl;
    private String googleId;
    private String idToken;
    private String mode; // LOGIN | REGISTER | GENERAL
}
