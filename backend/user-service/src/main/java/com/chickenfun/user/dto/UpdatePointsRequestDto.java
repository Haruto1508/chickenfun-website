package com.chickenfun.user.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdatePointsRequestDto {
    @NotNull(message = "Points delta is required")
    private Integer pointsDelta; // Positive to add, negative to deduct

    private String reason;
    private String orderPublicId;
}
