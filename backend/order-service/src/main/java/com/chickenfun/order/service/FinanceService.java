package com.chickenfun.order.service;

import com.chickenfun.order.dto.CreateExpenseRequestDto;
import com.chickenfun.order.dto.ExpenseDto;
import com.chickenfun.order.dto.FinanceSummaryDto;
import com.chickenfun.order.dto.OrderDto;

import java.time.LocalDate;
import java.util.List;

public interface FinanceService {
    FinanceSummaryDto getFinanceSummary(LocalDate fromDate, LocalDate toDate);

    OrderDto reconcilePaymentStatus(String orderId, String paymentStatus);

    List<ExpenseDto> getExpenses(LocalDate fromDate, LocalDate toDate, String category);

    ExpenseDto createExpense(CreateExpenseRequestDto request);

    void deleteExpense(String id);
}
