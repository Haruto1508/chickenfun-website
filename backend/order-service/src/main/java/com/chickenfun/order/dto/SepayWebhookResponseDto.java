package com.chickenfun.order.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SepayWebhookResponseDto {
    private boolean success;
    private String message;
    private String orderNumber;
    private String paymentCode;
    private String paymentStatus;
}
