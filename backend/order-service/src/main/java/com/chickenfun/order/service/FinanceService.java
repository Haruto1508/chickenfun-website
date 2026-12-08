package com.chickenfun.order.service;

import com.chickenfun.order.dto.FinanceSummaryDto;
import com.chickenfun.order.dto.OrderDto;

import java.time.LocalDate;

public interface FinanceService {
    FinanceSummaryDto getFinanceSummary(LocalDate fromDate, LocalDate toDate);

    OrderDto reconcilePaymentStatus(String orderId, String paymentStatus);
}
