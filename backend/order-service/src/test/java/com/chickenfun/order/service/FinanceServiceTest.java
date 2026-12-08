package com.chickenfun.order.service;

import com.chickenfun.order.dto.FinanceSummaryDto;
import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.entity.Order;
import com.chickenfun.order.exception.AppException;
import com.chickenfun.order.exception.ErrorCode;
import com.chickenfun.order.repository.OrderRepository;
import com.chickenfun.order.service.impl.FinanceServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FinanceServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private FinanceServiceImpl financeService;

    private Order paidSepayOrder;
    private Order pendingCashOrder;
    private Order cancelledOrder;

    @BeforeEach
    void setUp() {
        OffsetDateTime day1 = OffsetDateTime.of(2026, 12, 7, 10, 0, 0, 0, ZoneOffset.ofHours(7));
        OffsetDateTime day2 = OffsetDateTime.of(2026, 12, 8, 14, 0, 0, 0, ZoneOffset.ofHours(7));

        paidSepayOrder = Order.builder()
                .id("ord_1")
                .publicId("ord_pub_1")
                .orderNumber("JB-20261208-101")
                .orderType("DELIVERY")
                .status("COMPLETED")
                .paymentMethod("QR_TRANSFER")
                .paymentStatus("PAID")
                .paymentCode("CF261208100001")
                .sepayTransactionId(9001L)
                .subtotal(BigDecimal.valueOf(200000))
                .tax(BigDecimal.valueOf(16000))
                .deliveryFee(BigDecimal.valueOf(15000))
                .voucherDiscount(BigDecimal.valueOf(20000))
                .pointsDiscount(BigDecimal.valueOf(10000))
                .discount(BigDecimal.valueOf(30000))
                .totalAmount(BigDecimal.valueOf(201000))
                .createdAt(day2)
                .build();

        pendingCashOrder = Order.builder()
                .id("ord_2")
                .publicId("ord_pub_2")
                .orderNumber("POS-20261207-102")
                .orderType("TAKEAWAY")
                .status("PREPARING")
                .paymentMethod("CASH")
                .paymentStatus("PENDING")
                .subtotal(BigDecimal.valueOf(100000))
                .tax(BigDecimal.valueOf(8000))
                .deliveryFee(BigDecimal.ZERO)
                .voucherDiscount(BigDecimal.ZERO)
                .pointsDiscount(BigDecimal.ZERO)
                .discount(BigDecimal.ZERO)
                .totalAmount(BigDecimal.valueOf(108000))
                .createdAt(day1)
                .build();

        cancelledOrder = Order.builder()
                .id("ord_3")
                .publicId("ord_pub_3")
                .orderNumber("JB-20261208-103")
                .orderType("DELIVERY")
                .status("CANCELLED")
                .paymentMethod("CASH")
                .paymentStatus("PENDING")
                .subtotal(BigDecimal.valueOf(50000))
                .totalAmount(BigDecimal.valueOf(50000))
                .createdAt(day2)
                .build();
    }

    @Test
    @DisplayName("1. Tính đúng tổng hợp tài chính: thực thu, công nợ, giảm giá, thuế, SePay và chuỗi ngày")
    void testGetFinanceSummary_AllOrders() {
        when(orderRepository.findAllByOrderByCreatedAtDesc())
                .thenReturn(List.of(paidSepayOrder, pendingCashOrder, cancelledOrder));

        FinanceSummaryDto summary = financeService.getFinanceSummary(null, null);

        assertEquals(3, summary.getTotalOrders());
        assertEquals(1, summary.getPaidOrders());
        assertEquals(1, summary.getPendingOrders());
        assertEquals(1, summary.getCancelledOrders());

        assertEquals(BigDecimal.valueOf(201000), summary.getNetPaidRevenue());
        assertEquals(BigDecimal.valueOf(108000), summary.getPendingReceivable());
        assertEquals(BigDecimal.valueOf(50000), summary.getCancelledOrFailedAmount());
        assertEquals(BigDecimal.valueOf(30000), summary.getTotalDiscount());
        assertEquals(BigDecimal.valueOf(24000), summary.getTotalTax());
        assertEquals(1, summary.getSepayReconciledCount());
        assertEquals(BigDecimal.valueOf(201000), summary.getSepayReconciledAmount());
        assertEquals(2, summary.getDailyRevenue().size());
    }

    @Test
    @DisplayName("2. Lọc báo cáo tài chính theo khoảng ngày chính xác")
    void testGetFinanceSummary_DateFilter() {
        when(orderRepository.findAllByOrderByCreatedAtDesc())
                .thenReturn(List.of(paidSepayOrder, pendingCashOrder, cancelledOrder));

        FinanceSummaryDto summary = financeService.getFinanceSummary(
                LocalDate.of(2026, 12, 8),
                LocalDate.of(2026, 12, 8)
        );

        assertEquals(2, summary.getTotalOrders());
        assertEquals(BigDecimal.valueOf(201000), summary.getNetPaidRevenue());
        assertEquals(BigDecimal.ZERO, summary.getPendingReceivable());
        assertEquals(1, summary.getDailyRevenue().size());
    }

    @Test
    @DisplayName("3. Đối soát thủ công đơn PENDING sang PAID thành công và ghi nhận paidAt")
    void testReconcilePaymentStatus_Success() {
        when(orderRepository.findByPublicId("ord_pub_2")).thenReturn(Optional.of(pendingCashOrder));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderDto result = financeService.reconcilePaymentStatus("ord_pub_2", "PAID");

        assertEquals("PAID", result.getPaymentStatus());
        assertNotNull(result.getPaidAt());
    }

    @Test
    @DisplayName("4. Chặn đối soát thu tiền đối với đơn hàng đã bị hủy")
    void testReconcilePaymentStatus_CancelledOrderForbidden() {
        when(orderRepository.findByPublicId("ord_pub_3")).thenReturn(Optional.of(cancelledOrder));

        AppException ex = assertThrows(AppException.class,
                () -> financeService.reconcilePaymentStatus("ord_pub_3", "PAID"));
        assertEquals(ErrorCode.ORDER_CANCELLED_RECONCILE_FORBIDDEN, ex.getErrorCode());
    }

    @Test
    @DisplayName("5. Chặn trạng thái thanh toán không hợp lệ")
    void testReconcilePaymentStatus_InvalidStatus() {
        AppException ex = assertThrows(AppException.class,
                () -> financeService.reconcilePaymentStatus("ord_pub_2", "UNKNOWN"));
        assertEquals(ErrorCode.PAYMENT_STATUS_INVALID, ex.getErrorCode());
    }
}
