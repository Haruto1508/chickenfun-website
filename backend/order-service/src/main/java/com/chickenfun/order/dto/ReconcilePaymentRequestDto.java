package com.chickenfun.order.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReconcilePaymentRequestDto {
    @NotBlank(message = "Trạng thái thanh toán không được để trống")
    private String paymentStatus;
}
