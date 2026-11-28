package com.chickenfun.order.service;

import com.chickenfun.order.dto.OrderDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {
    List<OrderDto> getAllOrders();
    Page<OrderDto> getAllOrdersPaged(Pageable pageable);
    OrderDto getOrderById(String id);
    OrderDto createOrder(OrderDto request);
    OrderDto updateOrderStatus(String id, String newStatus);
}
