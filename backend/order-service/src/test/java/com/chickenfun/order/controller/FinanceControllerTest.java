package com.chickenfun.order.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.order.dto.CreateExpenseRequestDto;
import com.chickenfun.order.dto.ExpenseDto;
import com.chickenfun.order.dto.FinanceSummaryDto;
import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.dto.ReconcilePaymentRequestDto;
import com.chickenfun.order.service.FinanceService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FinanceControllerTest {

    @Mock
    private FinanceService financeService;

    @InjectMocks
    private FinanceController financeController;

    @Test
    @DisplayName("1. GET /api/v1/finance/summary trả về ApiResponse<FinanceSummaryDto>")
    void testGetFinanceSummary() {
        FinanceSummaryDto dto = FinanceSummaryDto.builder()
                .netPaidRevenue(BigDecimal.valueOf(500000))
                .pendingReceivable(BigDecimal.valueOf(100000))
                .totalExpenses(BigDecimal.valueOf(150000))
                .netProfit(BigDecimal.valueOf(350000))
                .totalOrders(5)
                .build();

        LocalDate from = LocalDate.of(2026, 12, 1);
        LocalDate to = LocalDate.of(2026, 12, 8);
        when(financeService.getFinanceSummary(from, to)).thenReturn(dto);

        ResponseEntity<ApiResponse<FinanceSummaryDto>> res = financeController.getFinanceSummary(from, to);

        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
        assertEquals(BigDecimal.valueOf(500000), res.getBody().getData().getNetPaidRevenue());
        assertEquals(BigDecimal.valueOf(350000), res.getBody().getData().getNetProfit());
        verify(financeService, times(1)).getFinanceSummary(from, to);
    }

    @Test
    @DisplayName("2. PATCH /api/v1/finance/orders/{id}/reconcile cập nhật trạng thái thanh toán")
    void testReconcilePaymentStatus() {
        OrderDto updated = OrderDto.builder()
                .id("ord_1")
                .paymentStatus("PAID")
                .build();
        ReconcilePaymentRequestDto req = new ReconcilePaymentRequestDto("PAID");

        when(financeService.reconcilePaymentStatus("ord_1", "PAID")).thenReturn(updated);

        ResponseEntity<ApiResponse<OrderDto>> res = financeController.reconcilePaymentStatus("ord_1", req);

        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
        assertEquals("PAID", res.getBody().getData().getPaymentStatus());
    }

    @Test
    @DisplayName("3. GET/POST/DELETE /api/v1/finance/expenses hoạt động đúng")
    void testExpensesEndpoints() {
        ExpenseDto dto = ExpenseDto.builder()
                .id("exp_1")
                .title("Nhập gà tươi")
                .category("INGREDIENTS")
                .amount(BigDecimal.valueOf(500000))
                .build();

        when(financeService.getExpenses(null, null, null)).thenReturn(List.of(dto));
        ResponseEntity<ApiResponse<List<ExpenseDto>>> listRes = financeController.getExpenses(null, null, null);
        assertEquals(HttpStatus.OK, listRes.getStatusCode());
        assertEquals(1, listRes.getBody().getData().size());

        CreateExpenseRequestDto req = CreateExpenseRequestDto.builder()
                .title("Nhập gà tươi")
                .category("INGREDIENTS")
                .amount(BigDecimal.valueOf(500000))
                .build();
        when(financeService.createExpense(req)).thenReturn(dto);
        ResponseEntity<ApiResponse<ExpenseDto>> createRes = financeController.createExpense(req);
        assertEquals(HttpStatus.CREATED, createRes.getStatusCode());
        assertEquals("exp_1", createRes.getBody().getData().getId());

        ResponseEntity<ApiResponse<Void>> delRes = financeController.deleteExpense("exp_1");
        assertEquals(HttpStatus.OK, delRes.getStatusCode());
        verify(financeService, times(1)).deleteExpense("exp_1");
    }
}
