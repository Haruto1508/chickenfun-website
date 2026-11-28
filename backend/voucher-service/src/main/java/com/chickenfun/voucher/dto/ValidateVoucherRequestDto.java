package com.chickenfun.voucher.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ValidateVoucherRequestDto {
    @NotBlank(message = "Voucher code is required")
    private String code;

    @NotNull(message = "Subtotal is required")
    private BigDecimal subtotal;

    private String userPublicId;
}
