package com.chickenfun.voucher.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RedeemVoucherRequestDto {
    @NotBlank(message = "User public ID is required")
    private String userPublicId;
}
