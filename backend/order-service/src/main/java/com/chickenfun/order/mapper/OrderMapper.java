package com.chickenfun.order.mapper;

import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.entity.Order;

import java.util.List;
import java.util.stream.Collectors;

public final class OrderMapper {

    private OrderMapper() {
    }

    public static OrderDto toDto(Order o) {
        List<OrderDto.OrderItemDto> itemDtos = (o.getItems() == null) ? List.of() :
                o.getItems().stream().map(i -> OrderDto.OrderItemDto.builder()
                        .id(i.getId())
                        .productId(i.getProductId())
                        .productPublicId(i.getProductPublicId())
                        .productName(OrderDto.MultiLangTextDto.builder()
                                .vi(i.getProductNameVi())
                                .en(i.getProductNameEn())
                                .ko(i.getProductNameKo())
                                .build())
                        .unitPrice(i.getUnitPrice())
                        .quantity(i.getQuantity())
                        .customizationNote(i.getCustomizationNotes())
                        .totalPrice(i.getTotalPrice())
                        .build()
                ).collect(Collectors.toList());

        return OrderDto.builder()
                .id(o.getId())
                .publicId(o.getPublicId())
                .orderNumber(o.getOrderNumber())
                .orderType(o.getOrderType())
                .userId(o.getUserId())
                .userPublicId(o.getUserPublicId())
                .customerName(o.getCustomerName())
                .customerPhone(o.getCustomerPhone())
                .deliveryAddress(o.getDeliveryAddress())
                .customerNote(o.getCustomerNote())
                .status(o.getStatus())
                .paymentMethod(o.getPaymentMethod())
                .paymentStatus(o.getPaymentStatus())
                .paymentCode(o.getPaymentCode())
                .sepayTransactionId(o.getSepayTransactionId())
                .paidAt(o.getPaidAt() != null ? o.getPaidAt().toString() : null)
                .subtotal(o.getSubtotal())
                .tax(o.getTax())
                .deliveryFee(o.getDeliveryFee())
                .discount(o.getDiscount())
                .voucherCode(o.getVoucherCode())
                .voucherDiscount(o.getVoucherDiscount())
                .pointsUsed(o.getPointsUsed())
                .pointsDiscount(o.getPointsDiscount())
                .pointsEarned(o.getPointsEarned())
                .totalAmount(o.getTotalAmount())
                .cashierName(o.getCashierName())
                .items(itemDtos)
                .createdAt(o.getCreatedAt() != null ? o.getCreatedAt().toString() : null)
                .updatedAt(o.getUpdatedAt() != null ? o.getUpdatedAt().toString() : null)
                .build();
    }
}
