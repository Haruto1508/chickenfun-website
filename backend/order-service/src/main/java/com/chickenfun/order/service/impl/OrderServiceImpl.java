package com.chickenfun.order.service.impl;

import com.chickenfun.common.dto.PageResponse;
import com.chickenfun.order.dto.CreateOrderRequestDto;
import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.entity.Order;
import com.chickenfun.order.entity.OrderItem;
import com.chickenfun.order.exception.AppException;
import com.chickenfun.order.exception.ErrorCode;
import com.chickenfun.order.repository.OrderRepository;
import com.chickenfun.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Object getAllOrders(Integer page, Integer size) {
        if (page != null && size != null) {
            return getOrdersPaged(page, size);
        }
        return getAllOrders();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderDto> getOrdersPaged(int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        return getAllOrdersPaged(pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderDto> getAllOrdersPaged(Pageable pageable) {
        Page<Order> orderPage = orderRepository.findAllByOrderByCreatedAtDesc(pageable);
        return PageResponse.of(orderPage.map(this::mapToDto));
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderById(String identifier) {
        return orderRepository.findByPublicId(identifier)
                .or(() -> orderRepository.findById(identifier))
                .map(this::mapToDto)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND, "Không tìm thấy đơn hàng với mã: " + identifier));
    }

    @Override
    public OrderDto createOrder(CreateOrderRequestDto request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new AppException(ErrorCode.ORDER_ITEMS_EMPTY);
        }

        for (CreateOrderRequestDto.CreateOrderItemRequestDto item : request.getItems()) {
            if (item.getQuantity() == null || item.getQuantity() <= 0) {
                throw new AppException(ErrorCode.ORDER_ITEM_QUANTITY_INVALID);
            }
        }

        if ("DELIVERY".equalsIgnoreCase(request.getOrderType())) {
            if (request.getDeliveryAddress() == null || request.getDeliveryAddress().isBlank()) {
                throw new AppException(ErrorCode.ORDER_DELIVERY_ADDRESS_REQUIRED);
            }
            if (request.getCustomerPhone() == null || request.getCustomerPhone().isBlank()) {
                throw new AppException(ErrorCode.ORDER_DELIVERY_PHONE_REQUIRED);
            }
        }

        // Tự động sinh ID nội bộ (Primary Key) và mã định danh công khai (Public ID)
        String orderId = "ord_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String shortDateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        int randSuffix = 100 + java.util.concurrent.ThreadLocalRandom.current().nextInt(900);
        int paymentSuffix = 100000 + java.util.concurrent.ThreadLocalRandom.current().nextInt(900000);
        String prefix = "DELIVERY".equalsIgnoreCase(request.getOrderType()) ? "JB" : "POS";
        String orderNumber = prefix + "-" + dateStr + "-" + randSuffix;
        String publicId = "ord_pub_" + dateStr + "_" + paymentSuffix;
        String paymentCode = "CF" + shortDateStr + paymentSuffix;

        int earnedPoints = (request.getSubtotal() != null)
                ? (int) (request.getSubtotal().doubleValue() * 0.05)
                : 0;

        String initialPaymentStatus = request.getPaymentStatus() != null ? request.getPaymentStatus() : "PENDING";

        Order order = Order.builder()
                .id(orderId)
                .publicId(publicId)
                .orderNumber(orderNumber)
                .orderType(request.getOrderType() != null ? request.getOrderType() : "DELIVERY")
                .userPublicId(request.getUserPublicId())
                .customerName(request.getCustomerName() != null ? request.getCustomerName() : "Khách lẻ")
                .customerPhone(request.getCustomerPhone())
                .deliveryAddress(request.getDeliveryAddress())
                .customerNote(request.getCustomerNote())
                .status(request.getStatus() != null ? request.getStatus() : "PENDING")
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "CASH")
                .paymentStatus(initialPaymentStatus)
                .paymentCode(paymentCode)
                .paidAt("PAID".equalsIgnoreCase(initialPaymentStatus) ? OffsetDateTime.now() : null)
                .subtotal(request.getSubtotal())
                .tax(request.getTax())
                .deliveryFee(request.getDeliveryFee())
                .discount(request.getDiscount())
                .voucherCode(request.getVoucherCode())
                .voucherDiscount(request.getVoucherDiscount())
                .pointsUsed(request.getPointsUsed())
                .pointsDiscount(request.getPointsDiscount())
                .pointsEarned(earnedPoints)
                .totalAmount(request.getTotalAmount())
                .cashierName(request.getCashierName())
                .createdAt(OffsetDateTime.now())
                .updatedAt(OffsetDateTime.now())
                .build();

        List<OrderItem> items = request.getItems().stream().map(i -> {
            String vi = i.getProductName() != null ? i.getProductName().getVi() : "Món ăn";
            String en = i.getProductName() != null ? i.getProductName().getEn() : vi;
            String ko = i.getProductName() != null ? i.getProductName().getKo() : vi;
            return OrderItem.builder()
                    .id("item_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12))
                    .order(order)
                    .productPublicId(i.getProductPublicId())
                    .productNameVi(vi)
                    .productNameEn(en)
                    .productNameKo(ko)
                    .unitPrice(i.getUnitPrice())
                    .quantity(i.getQuantity())
                    .customizationNotes(i.getCustomizationNote())
                    .totalPrice(i.getTotalPrice())
                    .build();
        }).collect(Collectors.toList());
        order.setItems(items);

        Order saved = orderRepository.save(order);
        return mapToDto(saved);
    }

    @Override
    public OrderDto updateOrderStatus(String id, String newStatus) {
        if (newStatus == null || newStatus.isBlank()) {
            throw new AppException(ErrorCode.ORDER_STATUS_MISSING);
        }

        List<String> validStatuses = List.of("PENDING", "PREPARING", "READY", "DELIVERING", "COMPLETED", "CANCELLED");
        if (!validStatuses.contains(newStatus.toUpperCase())) {
            throw new AppException(ErrorCode.ORDER_STATUS_INVALID, "Trạng thái đơn hàng không hợp lệ: " + newStatus);
        }

        Order order = orderRepository.findByPublicId(id)
                .or(() -> orderRepository.findById(id))
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND, "Không tìm thấy đơn hàng với id: " + id));

        String currentStatus = order.getStatus() != null ? order.getStatus().toUpperCase() : "";

        if ("COMPLETED".equals(currentStatus) && !"COMPLETED".equalsIgnoreCase(newStatus)) {
            throw new AppException(ErrorCode.ORDER_ALREADY_COMPLETED);
        }

        if ("CANCELLED".equals(currentStatus) && !"CANCELLED".equalsIgnoreCase(newStatus)) {
            throw new AppException(ErrorCode.ORDER_ALREADY_CANCELLED);
        }

        order.setStatus(newStatus.toUpperCase());
        order.setUpdatedAt(OffsetDateTime.now());
        Order saved = orderRepository.save(order);
        return mapToDto(saved);
    }

    private OrderDto mapToDto(Order o) {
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
