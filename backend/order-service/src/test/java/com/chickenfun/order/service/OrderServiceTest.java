package com.chickenfun.order.service;

import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.entity.Order;
import com.chickenfun.order.exception.AppException;
import com.chickenfun.order.exception.ErrorCode;
import com.chickenfun.order.repository.OrderRepository;
import com.chickenfun.order.service.impl.OrderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * ==============================================================================
 * 🍗 CHICKENFUN - UNIT TEST CHO ORDER SERVICE VỚI MOCKITO
 * ==============================================================================
 * Mục đích:
 * 1. Kiểm tra logic tạo đơn hàng (DELIVERY, TAKEAWAY, DINE_IN).
 * 2. Kiểm tra tự động tính toán tích lũy 5% điểm thưởng khi tạo đơn.
 * 3. Kiểm tra các validation: đơn trống món, thiếu địa chỉ/SĐT giao hàng.
 * 4. Kiểm tra vòng đời trạng thái đơn hàng (PENDING -> PREPARING -> COMPLETED).
 * 5. Bắt lỗi khi cố tình cập nhật đơn hàng đã COMPLETED hoặc trạng thái không hợp lệ.
 * ==============================================================================
 */
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    // @Mock: Giả lập repository tầng dữ liệu (Database)
    @Mock
    private OrderRepository orderRepository;

    // @InjectMocks: Tiêm OrderRepository giả lập vào service cần kiểm thử
    @InjectMocks
    private OrderServiceImpl orderService;

    private com.chickenfun.order.dto.CreateOrderRequestDto validOrderRequest;

    /**
     * Chuẩn bị dữ liệu đơn hàng mẫu hợp lệ trước mỗi bài test
     */
    @BeforeEach
    void setUp() {
        com.chickenfun.order.dto.CreateOrderRequestDto.CreateOrderItemRequestDto item = com.chickenfun.order.dto.CreateOrderRequestDto.CreateOrderItemRequestDto.builder()
                .productPublicId("prod_chk_1pc")
                .quantity(2)
                .unitPrice(BigDecimal.valueOf(36000))
                .totalPrice(BigDecimal.valueOf(72000))
                .productName(OrderDto.MultiLangTextDto.builder().vi("1 Miếng Gà Rán Giòn Cay").build())
                .build();

        validOrderRequest = com.chickenfun.order.dto.CreateOrderRequestDto.builder()
                .orderType("DELIVERY")
                .userPublicId("usr_an_nguyen_98")
                .customerName("Nguyen Van An")
                .customerPhone("0912345678")
                .deliveryAddress("720A Dien Bien Phu, Binh Thanh")
                .subtotal(BigDecimal.valueOf(72000))
                .deliveryFee(BigDecimal.valueOf(15000))
                .totalAmount(BigDecimal.valueOf(87000))
                .items(List.of(item))
                .build();
    }

    @Test
    @DisplayName("1. Tạo đơn hàng giao tận nơi thành công và tự động tích lũy 5% điểm")
    void testCreateOrder_Success() {
        // [ARRANGE]: Khi lưu đơn hàng, trả về chính thực thể được lưu
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // [ACT]: Gọi hàm tạo đơn hàng
        OrderDto created = orderService.createOrder(validOrderRequest);

        // [ASSERT]: Kiểm tra kết quả
        assertNotNull(created, "Đơn hàng tạo ra không được null");
        assertNotNull(created.getOrderNumber(), "Mã đơn hàng phải được tự động sinh");
        assertTrue(created.getOrderNumber().startsWith("JB-"), "Đơn giao hàng DELIVERY phải có tiền tố JB-");
        assertEquals("PENDING", created.getStatus(), "Trạng thái khởi tạo phải là PENDING");
        
        // Công thức nghiệp vụ: Tích lũy 5% của Subtotal (72.000đ * 5% = 3.600 điểm)
        assertEquals(3600, created.getPointsEarned(), "Điểm tích lũy phải bằng 5% của subtotal 72.000đ");
    }

    @Test
    @DisplayName("2. Bắt lỗi khi đơn hàng không có món nào (items empty)")
    void testCreateOrder_ItemsEmpty() {
        // Giỏ hàng rỗng
        validOrderRequest.setItems(List.of());

        // assertThrows: Khẳng định rằng khi gọi orderService.createOrder sẽ ném ra AppException
        AppException ex = assertThrows(AppException.class, () -> orderService.createOrder(validOrderRequest));
        assertEquals(ErrorCode.ORDER_ITEMS_EMPTY, ex.getErrorCode(), "Phải báo lỗi ORDER_ITEMS_EMPTY");
    }

    @Test
    @DisplayName("3. Bắt lỗi khi đơn giao hàng thiếu địa chỉ nhận hàng")
    void testCreateOrder_DeliveryAddressMissing() {
        // Đơn DELIVERY nhưng bỏ trống địa chỉ
        validOrderRequest.setDeliveryAddress("");

        AppException ex = assertThrows(AppException.class, () -> orderService.createOrder(validOrderRequest));
        assertEquals(ErrorCode.ORDER_DELIVERY_ADDRESS_REQUIRED, ex.getErrorCode(), "Phải yêu cầu địa chỉ giao hàng");
    }

    @Test
    @DisplayName("4. Cập nhật trạng thái đơn hàng hợp lệ (PENDING -> PREPARING -> COMPLETED)")
    void testUpdateOrderStatus_Valid() {
        // [ARRANGE]: Giả lập trong DB đang có đơn hàng trạng thái PENDING
        Order existingOrder = Order.builder()
                .id("ord_test_01")
                .status("PENDING")
                .build();

        when(orderRepository.findById("ord_test_01")).thenReturn(Optional.of(existingOrder));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // [ACT]: Cập nhật sang trạng thái đang chuẩn bị (PREPARING)
        OrderDto updated = orderService.updateOrderStatus("ord_test_01", "PREPARING");

        // [ASSERT]: Trạng thái mới phải là PREPARING
        assertEquals("PREPARING", updated.getStatus());
    }

    @Test
    @DisplayName("4b. Cập nhật trạng thái đơn hàng thông qua publicId thành công")
    void testUpdateOrderStatus_ByPublicId() {
        Order existingOrder = Order.builder()
                .id("ord_internal_01")
                .publicId("ord_pub_20261128_999")
                .status("PENDING")
                .build();

        when(orderRepository.findByPublicId("ord_pub_20261128_999")).thenReturn(Optional.of(existingOrder));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderDto updated = orderService.updateOrderStatus("ord_pub_20261128_999", "PREPARING");
        assertEquals("PREPARING", updated.getStatus());
    }

    @Test
    @DisplayName("5. Bắt lỗi khi đơn hàng đã COMPLETED mà cố gắng thay đổi trạng thái")
    void testUpdateOrderStatus_AlreadyCompleted() {
        // [ARRANGE]: Giả lập đơn hàng đã hoàn tất (COMPLETED)
        Order completedOrder = Order.builder()
                .id("ord_test_01")
                .status("COMPLETED")
                .build();

        when(orderRepository.findById("ord_test_01")).thenReturn(Optional.of(completedOrder));

        // [ACT & ASSERT]: Không cho phép hủy đơn đã hoàn tất
        AppException ex = assertThrows(AppException.class, () ->
                orderService.updateOrderStatus("ord_test_01", "CANCELLED"));
        assertEquals(ErrorCode.ORDER_ALREADY_COMPLETED, ex.getErrorCode(), "Không thể sửa đơn đã hoàn thành");
    }

    @Test
    @DisplayName("6. Bắt lỗi khi truyền trạng thái không hợp lệ")
    void testUpdateOrderStatus_InvalidStatus() {
        // Truyền trạng thái bậy bạ
        AppException ex = assertThrows(AppException.class, () ->
                orderService.updateOrderStatus("ord_test_01", "INVALID_STATUS"));
        assertEquals(ErrorCode.ORDER_STATUS_INVALID, ex.getErrorCode(), "Phải từ chối trạng thái không nằm trong danh mục");
    }

    @Test
    @DisplayName("7. Lấy danh sách đơn hàng có phân trang trả về PageResponse với status 200")
    void testGetAllOrdersPaged_Success() {
        Order sampleOrder = Order.builder()
                .id("ord_test_01")
                .publicId("ord_test_pub_01")
                .customerName("Nguyen Van An")
                .status("PENDING")
                .totalAmount(BigDecimal.valueOf(87000))
                .build();

        org.springframework.data.domain.Page<Order> pagedOrders = new org.springframework.data.domain.PageImpl<>(
                List.of(sampleOrder),
                org.springframework.data.domain.PageRequest.of(0, 10),
                1
        );

        when(orderRepository.findAllByOrderByCreatedAtDesc(any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(pagedOrders);

        com.chickenfun.order.dto.PageResponse<OrderDto> result = orderService.getAllOrdersPaged(
                org.springframework.data.domain.PageRequest.of(0, 10)
        );

        assertNotNull(result);
        assertEquals(200, result.getStatus(), "Status code phải là 200 OK");
        assertEquals("Success", result.getMessage());
        assertEquals(1, result.getContent().size());
        assertEquals("ord_test_01", result.getContent().get(0).getId());
        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getTotalPages());
        assertEquals(0, result.getPage());
        assertEquals(1, result.getPageNumber());
        assertTrue(result.isFirst());
        assertTrue(result.isLast());
    }

    @Test
    @DisplayName("8. getAllOrders phân nhánh đúng giữa chế độ phân trang và chế độ lấy toàn bộ")
    void testGetAllOrders_Branching() {
        Order sampleOrder = Order.builder()
                .id("ord_test_01")
                .publicId("ord_test_pub_01")
                .customerName("Nguyen Van An")
                .status("PENDING")
                .totalAmount(BigDecimal.valueOf(87000))
                .build();

        // 1. Khi có page & size -> Trả về PageResponse
        org.springframework.data.domain.Page<Order> paged = new org.springframework.data.domain.PageImpl<>(
                List.of(sampleOrder),
                org.springframework.data.domain.PageRequest.of(0, 5),
                1
        );
        when(orderRepository.findAllByOrderByCreatedAtDesc(any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(paged);

        Object pagedResult = orderService.getAllOrders(0, 5);
        assertInstanceOf(com.chickenfun.order.dto.PageResponse.class, pagedResult);

        // 2. Khi page == null -> Trả về List
        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(sampleOrder));
        Object unpagedResult = orderService.getAllOrders(null, null);
        assertInstanceOf(List.class, unpagedResult);
    }
}
