package com.chickenfun.order.service;

import com.chickenfun.common.dto.PageResponse;
import com.chickenfun.order.dto.CreateOrderRequestDto;
import com.chickenfun.order.dto.OrderDto;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {
    List<OrderDto> getAllOrders();
    Object getAllOrders(Integer page, Integer size);
    PageResponse<OrderDto> getOrdersPaged(int page, int size);
    PageResponse<OrderDto> getAllOrdersPaged(Pageable pageable);
    OrderDto getOrderById(String id);
    OrderDto createOrder(CreateOrderRequestDto request);
    OrderDto updateOrderStatus(String id, String newStatus);
}
