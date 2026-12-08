package com.chickenfun.order.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Thông tin cấu hình công khai để Frontend dựng ảnh VietQR (không chứa API Key).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SepayConfigDto {
    private String bankCode;
    private String accountNumber;
    private String accountName;
    private boolean enabled;
    private String qrBaseUrl;
}
