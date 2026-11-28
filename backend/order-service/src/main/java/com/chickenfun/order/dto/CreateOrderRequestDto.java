package com.chickenfun.order.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * DTO nhận dữ liệu tạo mới đơn hàng từ UI / Client.
 * TUYỆT ĐỐI KHÔNG chứa id (khóa chính DB), publicId, orderNumber, createdAt.
 * Tất cả các trường định danh tham chiếu từ bên ngoài đều sử dụng publicId (userPublicId, productPublicId).
 * Backend sẽ tự động sinh id nội bộ, publicId và orderNumber.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateOrderRequestDto {
    private String orderType; // DELIVERY, DINE_IN, TAKEAWAY
    private String userPublicId;
    private String customerName;
    private String customerPhone;
    private String deliveryAddress;
    private String customerNote;

    @NotEmpty(message = "Đơn hàng phải có ít nhất 1 món ăn")
    @Valid
    private List<CreateOrderItemRequestDto> items;

    private BigDecimal subtotal;
    private BigDecimal tax;
    private BigDecimal deliveryFee;
    private BigDecimal discount;
    private String voucherCode;
    private BigDecimal voucherDiscount;
    private Integer pointsUsed;
    private BigDecimal pointsDiscount;
    private BigDecimal totalAmount;
    private String status;
    private String paymentMethod;
    private String paymentStatus;
    private String cashierName;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateOrderItemRequestDto {
        private String productPublicId;
        private OrderDto.MultiLangTextDto productName;
        private BigDecimal unitPrice;
        private Integer quantity;
        private String customizationNote;
        private BigDecimal totalPrice;
    }
}
