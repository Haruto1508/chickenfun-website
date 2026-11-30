package com.chickenfun.order.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.order.dto.CreateOrderRequestDto;
import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.dto.UpdateOrderStatusRequestDto;
import com.chickenfun.order.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * =============================================================================
 * 🍗 CHICKENFUN - UNIT TEST CHO ORDER CONTROLLER
 * =============================================================================
 * Đảm bảo:
 * 1. Controller không chứa logic nghiệp vụ, chỉ điều hướng xuống Service.
 * 2. Phản hồi luôn được bọc trong ApiResponse<T> chuẩn hóa.
 * 3. Trả về đúng HTTP Status Code (200 OK, 201 CREATED).
 * =============================================================================
 */
@ExtendWith(MockitoExtension.class)
class OrderControllerTest {

    @Mock
    private OrderService orderService;

    @InjectMocks
    private OrderController orderController;

    private OrderDto mockOrderDto;

    @BeforeEach
    void setUp() {
        mockOrderDto = OrderDto.builder()
                .id("ord_test_01")
                .publicId("ord_test_pub_01")
                .orderNumber("JB-123456")
                .customerName("Nguyen Van An")
                .customerPhone("0912345678")
                .status("PENDING")
                .totalAmount(BigDecimal.valueOf(87000))
                .build();
    }

    @Test
    @DisplayName("1. GET /api/v1/orders bọc dữ liệu trong ApiResponse<Object> và trả về 200 OK")
    void testGetAllOrders() {
        when(orderService.getAllOrders(0, 10)).thenReturn(List.of(mockOrderDto));

        ResponseEntity<ApiResponse<Object>> response = orderController.getAllOrders(0, 10);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(200, response.getBody().getStatus());
        assertEquals("Success", response.getBody().getMessage());
        verify(orderService, times(1)).getAllOrders(0, 10);
    }

    @Test
    @DisplayName("2. GET /api/v1/orders/{id} trả về ApiResponse<OrderDto>")
    void testGetOrderById() {
        when(orderService.getOrderById("ord_test_01")).thenReturn(mockOrderDto);

        ResponseEntity<ApiResponse<OrderDto>> response = orderController.getOrderById("ord_test_01");

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("JB-123456", response.getBody().getData().getOrderNumber());
        verify(orderService, times(1)).getOrderById("ord_test_01");
    }

    @Test
    @DisplayName("3. POST /api/v1/orders tạo đơn mới trả về 201 CREATED và ApiResponse")
    void testCreateOrder() {
        CreateOrderRequestDto request = CreateOrderRequestDto.builder()
                .orderType("DELIVERY")
                .customerName("Nguyen Van An")
                .customerPhone("0912345678")
                .deliveryAddress("720A Dien Bien Phu")
                .items(List.of())
                .build();

        when(orderService.createOrder(request)).thenReturn(mockOrderDto);

        ResponseEntity<ApiResponse<OrderDto>> response = orderController.createOrder(request);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(201, response.getBody().getStatus());
        assertEquals("Tạo đơn hàng thành công", response.getBody().getMessage());
        assertEquals(mockOrderDto, response.getBody().getData());
        verify(orderService, times(1)).createOrder(request);
    }

    @Test
    @DisplayName("4. PATCH /api/v1/orders/{id}/status cập nhật trạng thái đơn thành công")
    void testUpdateOrderStatus() {
        UpdateOrderStatusRequestDto request = UpdateOrderStatusRequestDto.builder()
                .status("PREPARING")
                .build();

        mockOrderDto.setStatus("PREPARING");
        when(orderService.updateOrderStatus("ord_test_01", "PREPARING")).thenReturn(mockOrderDto);

        ResponseEntity<ApiResponse<OrderDto>> response = orderController.updateOrderStatus("ord_test_01", request);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(200, response.getBody().getStatus());
        assertEquals("Cập nhật trạng thái thành công", response.getBody().getMessage());
        assertEquals("PREPARING", response.getBody().getData().getStatus());
        verify(orderService, times(1)).updateOrderStatus("ord_test_01", "PREPARING");
    }
}
