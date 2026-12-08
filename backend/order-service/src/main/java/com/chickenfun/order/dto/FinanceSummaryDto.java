package com.chickenfun.order.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Báo cáo tổng hợp tài chính, doanh thu, chi phí & lợi nhuận dành cho Kế toán.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinanceSummaryDto {
    private BigDecimal grossSubtotal;
    private BigDecimal netPaidRevenue;
    private BigDecimal pendingReceivable;
    private BigDecimal cancelledOrFailedAmount;
    private BigDecimal totalVoucherDiscount;
    private BigDecimal totalPointsDiscount;
    private BigDecimal totalDiscount;
    private BigDecimal totalTax;
    private BigDecimal totalDeliveryFee;
    private BigDecimal averageOrderValue;

    private BigDecimal totalExpenses;
    private BigDecimal totalPurchaseCost;
    private BigDecimal totalOperatingCost;
    private BigDecimal netProfit;

    private long totalOrders;
    private long paidOrders;
    private long pendingOrders;
    private long cancelledOrders;

    private long sepayReconciledCount;
    private BigDecimal sepayReconciledAmount;

    private List<PaymentMethodStatDto> paymentMethodBreakdown;
    private List<OrderTypeStatDto> orderTypeBreakdown;
    private List<ExpenseCategoryStatDto> expenseCategoryBreakdown;
    private List<DailyRevenueDto> dailyRevenue;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PaymentMethodStatDto {
        private String paymentMethod;
        private long orderCount;
        private BigDecimal totalAmount;
        private BigDecimal paidAmount;
        private BigDecimal pendingAmount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderTypeStatDto {
        private String orderType;
        private long orderCount;
        private BigDecimal totalAmount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ExpenseCategoryStatDto {
        private String category;
        private long count;
        private BigDecimal totalAmount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DailyRevenueDto {
        private String date;
        private long orderCount;
        private BigDecimal paidRevenue;
        private BigDecimal pendingRevenue;
        private BigDecimal discountTotal;
        private BigDecimal expenseTotal;
    }
}
