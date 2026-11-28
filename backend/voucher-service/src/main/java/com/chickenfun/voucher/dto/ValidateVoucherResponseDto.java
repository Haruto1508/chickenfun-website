package com.chickenfun.voucher.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ValidateVoucherResponseDto {
    private boolean valid;
    private String errorCode;
    private String messageKey;
    private String message;
    private VoucherResponseDto voucher;
    private BigDecimal discountAmount;
}
