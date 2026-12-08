package com.chickenfun.order.service.impl;

import com.chickenfun.order.dto.FinanceSummaryDto;
import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.entity.Order;
import com.chickenfun.order.exception.AppException;
import com.chickenfun.order.exception.ErrorCode;
import com.chickenfun.order.mapper.OrderMapper;
import com.chickenfun.order.repository.OrderRepository;
import com.chickenfun.order.service.FinanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class FinanceServiceImpl implements FinanceService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final List<String> VALID_PAYMENT_STATUSES = List.of("PENDING", "PAID", "FAILED");

    private final OrderRepository orderRepository;

    @Override
    @Transactional(readOnly = true)
    public FinanceSummaryDto getFinanceSummary(LocalDate fromDate, LocalDate toDate) {
        List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();

        List<Order> filtered = allOrders.stream()
                .filter(o -> isWithinDateRange(o.getCreatedAt(), fromDate, toDate))
                .toList();

        BigDecimal grossSubtotal = BigDecimal.ZERO;
        BigDecimal netPaidRevenue = BigDecimal.ZERO;
        BigDecimal pendingReceivable = BigDecimal.ZERO;
        BigDecimal cancelledOrFailedAmount = BigDecimal.ZERO;
        BigDecimal totalVoucherDiscount = BigDecimal.ZERO;
        BigDecimal totalPointsDiscount = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;
        BigDecimal totalDeliveryFee = BigDecimal.ZERO;
        BigDecimal sepayReconciledAmount = BigDecimal.ZERO;

        long totalOrders = filtered.size();
        long paidOrders = 0;
        long pendingOrders = 0;
        long cancelledOrders = 0;
        long sepayReconciledCount = 0;

        Map<String, FinanceSummaryDto.PaymentMethodStatDto> methodStats = new LinkedHashMap<>();
        for (String method : List.of("CASH", "QR_TRANSFER", "CARD")) {
            methodStats.put(method, FinanceSummaryDto.PaymentMethodStatDto.builder()
                    .paymentMethod(method)
                    .orderCount(0)
                    .totalAmount(BigDecimal.ZERO)
                    .paidAmount(BigDecimal.ZERO)
                    .pendingAmount(BigDecimal.ZERO)
                    .build());
        }

        Map<String, FinanceSummaryDto.OrderTypeStatDto> typeStats = new LinkedHashMap<>();
        for (String type : List.of("DELIVERY", "TAKEAWAY", "DINE_IN")) {
            typeStats.put(type, FinanceSummaryDto.OrderTypeStatDto.builder()
                    .orderType(type)
                    .orderCount(0)
                    .totalAmount(BigDecimal.ZERO)
                    .build());
        }

        Map<LocalDate, FinanceSummaryDto.DailyRevenueDto> dailyMap = new TreeMap<>();

        for (Order o : filtered) {
            String orderStatus = upperOrDefault(o.getStatus(), "PENDING");
            String payStatus = upperOrDefault(o.getPaymentStatus(), "PENDING");
            String payMethod = upperOrDefault(o.getPaymentMethod(), "CASH");
            String orderType = upperOrDefault(o.getOrderType(), "DELIVERY");

            BigDecimal amount = safe(o.getTotalAmount());
            BigDecimal subtotal = safe(o.getSubtotal());
            BigDecimal voucherDisc = safe(o.getVoucherDiscount());
            BigDecimal pointsDisc = safe(o.getPointsDiscount());
            BigDecimal discount = safe(o.getDiscount());
            if (discount.compareTo(BigDecimal.ZERO) == 0
                    && (voucherDisc.compareTo(BigDecimal.ZERO) > 0 || pointsDisc.compareTo(BigDecimal.ZERO) > 0)) {
                discount = voucherDisc.add(pointsDisc);
            }
            BigDecimal tax = safe(o.getTax());
            BigDecimal deliveryFee = safe(o.getDeliveryFee());

            boolean isCancelled = "CANCELLED".equals(orderStatus);
            boolean isPaid = !isCancelled && "PAID".equals(payStatus);
            boolean isFailed = !isCancelled && "FAILED".equals(payStatus);

            if (isCancelled || isFailed) {
                if (isCancelled) {
                    cancelledOrders++;
                }
                cancelledOrFailedAmount = cancelledOrFailedAmount.add(amount);
                continue;
            }

            grossSubtotal = grossSubtotal.add(subtotal);
            totalVoucherDiscount = totalVoucherDiscount.add(voucherDisc);
            totalPointsDiscount = totalPointsDiscount.add(pointsDisc);
            totalDiscount = totalDiscount.add(discount);
            totalTax = totalTax.add(tax);
            totalDeliveryFee = totalDeliveryFee.add(deliveryFee);

            if (isPaid) {
                paidOrders++;
                netPaidRevenue = netPaidRevenue.add(amount);
                if (o.getSepayTransactionId() != null) {
                    sepayReconciledCount++;
                    sepayReconciledAmount = sepayReconciledAmount.add(amount);
                }
            } else {
                pendingOrders++;
                pendingReceivable = pendingReceivable.add(amount);
            }

            FinanceSummaryDto.PaymentMethodStatDto mStat = methodStats.computeIfAbsent(payMethod,
                    m -> FinanceSummaryDto.PaymentMethodStatDto.builder()
                            .paymentMethod(m)
                            .orderCount(0)
                            .totalAmount(BigDecimal.ZERO)
                            .paidAmount(BigDecimal.ZERO)
                            .pendingAmount(BigDecimal.ZERO)
                            .build());
            mStat.setOrderCount(mStat.getOrderCount() + 1);
            mStat.setTotalAmount(mStat.getTotalAmount().add(amount));
            if (isPaid) {
                mStat.setPaidAmount(mStat.getPaidAmount().add(amount));
            } else {
                mStat.setPendingAmount(mStat.getPendingAmount().add(amount));
            }

            FinanceSummaryDto.OrderTypeStatDto tStat = typeStats.computeIfAbsent(orderType,
                    t -> FinanceSummaryDto.OrderTypeStatDto.builder()
                            .orderType(t)
                            .orderCount(0)
                            .totalAmount(BigDecimal.ZERO)
                            .build());
            tStat.setOrderCount(tStat.getOrderCount() + 1);
            tStat.setTotalAmount(tStat.getTotalAmount().add(amount));

            LocalDate day = toLocalDate(o.getCreatedAt());
            FinanceSummaryDto.DailyRevenueDto dayStat = dailyMap.computeIfAbsent(day,
                    d -> FinanceSummaryDto.DailyRevenueDto.builder()
                            .date(d.toString())
                            .orderCount(0)
                            .paidRevenue(BigDecimal.ZERO)
                            .pendingRevenue(BigDecimal.ZERO)
                            .discountTotal(BigDecimal.ZERO)
                            .build());
            dayStat.setOrderCount(dayStat.getOrderCount() + 1);
            dayStat.setDiscountTotal(dayStat.getDiscountTotal().add(discount));
            if (isPaid) {
                dayStat.setPaidRevenue(dayStat.getPaidRevenue().add(amount));
            } else {
                dayStat.setPendingRevenue(dayStat.getPendingRevenue().add(amount));
            }
        }

        long activeOrderCount = paidOrders + pendingOrders;
        BigDecimal totalActiveRevenue = netPaidRevenue.add(pendingReceivable);
        BigDecimal avgOrderValue = activeOrderCount > 0
                ? totalActiveRevenue.divide(BigDecimal.valueOf(activeOrderCount), 0, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        return FinanceSummaryDto.builder()
                .grossSubtotal(grossSubtotal)
                .netPaidRevenue(netPaidRevenue)
                .pendingReceivable(pendingReceivable)
                .cancelledOrFailedAmount(cancelledOrFailedAmount)
                .totalVoucherDiscount(totalVoucherDiscount)
                .totalPointsDiscount(totalPointsDiscount)
                .totalDiscount(totalDiscount)
                .totalTax(totalTax)
                .totalDeliveryFee(totalDeliveryFee)
                .averageOrderValue(avgOrderValue)
                .totalOrders(totalOrders)
                .paidOrders(paidOrders)
                .pendingOrders(pendingOrders)
                .cancelledOrders(cancelledOrders)
                .sepayReconciledCount(sepayReconciledCount)
                .sepayReconciledAmount(sepayReconciledAmount)
                .paymentMethodBreakdown(new ArrayList<>(methodStats.values()))
                .orderTypeBreakdown(new ArrayList<>(typeStats.values()))
                .dailyRevenue(new ArrayList<>(dailyMap.values()))
                .build();
    }

    @Override
    public OrderDto reconcilePaymentStatus(String orderId, String paymentStatus) {
        String normalized = paymentStatus != null ? paymentStatus.trim().toUpperCase(Locale.ROOT) : "";
        if (!VALID_PAYMENT_STATUSES.contains(normalized)) {
            throw new AppException(ErrorCode.PAYMENT_STATUS_INVALID);
        }

        Order order = orderRepository.findByPublicId(orderId)
                .or(() -> orderRepository.findById(orderId))
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND, "Không tìm thấy đơn hàng với id: " + orderId));

        if ("CANCELLED".equalsIgnoreCase(order.getStatus()) && "PAID".equals(normalized)) {
            throw new AppException(ErrorCode.ORDER_CANCELLED_RECONCILE_FORBIDDEN);
        }

        order.setPaymentStatus(normalized);
        if ("PAID".equals(normalized) && order.getPaidAt() == null) {
            order.setPaidAt(OffsetDateTime.now());
        } else if (!"PAID".equals(normalized)) {
            order.setPaidAt(null);
        }
        order.setUpdatedAt(OffsetDateTime.now());

        Order saved = orderRepository.save(order);
        return OrderMapper.toDto(saved);
    }

    private boolean isWithinDateRange(OffsetDateTime createdAt, LocalDate fromDate, LocalDate toDate) {
        if (fromDate == null && toDate == null) {
            return true;
        }
        LocalDate date = toLocalDate(createdAt);
        if (fromDate != null && date.isBefore(fromDate)) {
            return false;
        }
        if (toDate != null && date.isAfter(toDate)) {
            return false;
        }
        return true;
    }

    private LocalDate toLocalDate(OffsetDateTime dt) {
        if (dt == null) {
            return LocalDate.now(VN_ZONE);
        }
        return dt.atZoneSameInstant(VN_ZONE).toLocalDate();
    }

    private BigDecimal safe(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private String upperOrDefault(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim().toUpperCase(Locale.ROOT);
    }
}
