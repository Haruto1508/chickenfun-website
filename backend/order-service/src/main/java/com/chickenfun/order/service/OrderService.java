package com.chickenfun.order.service;

import com.chickenfun.order.dto.OrderDto;

import java.util.List;

public interface OrderService {
    List<OrderDto> getAllOrders();
    OrderDto getOrderById(String id);
    OrderDto createOrder(OrderDto request);
    OrderDto updateOrderStatus(String id, String newStatus);
}
