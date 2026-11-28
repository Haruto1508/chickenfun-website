package com.chickenfun.voucher.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VoucherResponseDto {
    private Long id; // Internal ID
    private String publicId; // Public ID exposed externally
    private String code;
    private MultiLangTextDto title;
    private MultiLangTextDto description;
    private String discountType; // 'PERCENT' or 'FIXED'
    private BigDecimal discountValue;
    private BigDecimal minOrderAmount;
    private BigDecimal maxDiscount;
    private Integer pointsCost;
    private Boolean isActive;
    private OffsetDateTime expiresAt;
    private OffsetDateTime createdAt;
}
