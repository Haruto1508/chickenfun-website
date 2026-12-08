package com.chickenfun.order.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.common.dto.PageResponse;
import com.chickenfun.order.dto.*;
import com.chickenfun.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN', 'ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Object>> getAllOrders(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getAllOrders(page, size)));
    }

    @GetMapping("/paged")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN', 'ACCOUNTANT')")
    public ResponseEntity<ApiResponse<PageResponse<OrderDto>>> getOrdersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrdersPaged(page, size)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<OrderDto>> getOrderById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrderById(id)));
    }

    @PostMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<OrderDto>> createOrder(@Valid @RequestBody CreateOrderRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(orderService.createOrder(request), "Tạo đơn hàng thành công"));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<OrderDto>> updateOrderStatus(
            @PathVariable String id,
            @Valid @RequestBody UpdateOrderStatusRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.updateOrderStatus(id, request.getStatus()), "Cập nhật trạng thái thành công"));
    }
}
