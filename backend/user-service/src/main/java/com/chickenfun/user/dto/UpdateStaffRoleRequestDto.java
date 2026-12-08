package com.chickenfun.user.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateStaffRoleRequestDto {

    @NotBlank(message = "Quyền phân hệ không được để trống")
    private String role;
}
