package com.chickenfun.order.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDto {
    private String id;
    private String publicId;
    private String orderNumber;
    private String orderType;
    private Long userId;
    private String userPublicId;
    private String customerName;
    private String customerPhone;
    private String deliveryAddress;
    private String customerNote;
    private List<OrderItemDto> items;
    private BigDecimal subtotal;
    private BigDecimal tax;
    private BigDecimal deliveryFee;
    private BigDecimal discount;
    private String voucherCode;
    private BigDecimal voucherDiscount;
    private Integer pointsUsed;
    private BigDecimal pointsDiscount;
    private Integer pointsEarned;
    private BigDecimal totalAmount;
    private String status;
    private String paymentMethod;
    private String paymentStatus;
    private String paymentCode;
    private Long sepayTransactionId;
    private String paidAt;
    private String cashierName;
    private String createdAt;
    private String updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderItemDto {
        private String id;
        private String productId;
        private String productPublicId;
        private MultiLangTextDto productName;
        private BigDecimal unitPrice;
        private Integer quantity;
        private String customizationNote;
        private BigDecimal totalPrice;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MultiLangTextDto {
        private String vi;
        private String en;
        private String ko;
    }
}
