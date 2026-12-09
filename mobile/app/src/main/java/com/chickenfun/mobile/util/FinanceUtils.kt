package com.chickenfun.mobile.util

import com.chickenfun.mobile.data.model.DailyRevenuePoint
import com.chickenfun.mobile.data.model.Expense
import com.chickenfun.mobile.data.model.ExpenseCategoryStat
import com.chickenfun.mobile.data.model.FinanceSummary
import com.chickenfun.mobile.data.model.Order
import com.chickenfun.mobile.data.model.OrderTypeStat
import com.chickenfun.mobile.data.model.PaymentMethodStat
import com.chickenfun.mobile.data.model.TradingEntry
import com.chickenfun.mobile.data.model.Voucher
import kotlin.math.max
import kotlin.math.min
import kotlin.math.round

object FinanceUtils {

    fun extractYmd(isoOrDate: String?): String {
        if (isoOrDate.isNullOrBlank()) return ""
        return isoOrDate.take(10)
    }

    fun calculateVoucherDiscount(voucher: Voucher?, subtotal: Double): Double {
        if (voucher == null || subtotal < voucher.minOrderAmount) return 0.0
        return if (voucher.discountType.equals("PERCENT", ignoreCase = true)) {
            val raw = round(subtotal * voucher.discountValue / 100.0)
            val maxDisc = voucher.maxDiscount
            if (maxDisc != null && maxDisc > 0) min(raw, maxDisc) else raw
        } else {
            min(voucher.discountValue, subtotal)
        }
    }

    fun calculateOrderTotal(
        subtotal: Double,
        orderType: String,
        voucherDiscount: Double,
        pointsUsed: Int,
        taxRate: Double = 0.08
    ): Double {
        val totalDiscount = min(subtotal, voucherDiscount + pointsUsed.toDouble())
        val discountedSubtotal = max(0.0, subtotal - totalDiscount)
        val deliveryFee = if (orderType.equals("DELIVERY", ignoreCase = true) && subtotal > 0) 15000.0 else 0.0
        val tax = round(discountedSubtotal * taxRate)
        return max(0.0, discountedSubtotal + deliveryFee + tax)
    }

    fun calculateEarnedPoints(totalAmount: Double): Int {
        return (totalAmount * 0.05).toInt()
    }

    fun computeFinanceSummaryFromOrders(
        orders: List<Order>,
        from: String? = null,
        to: String? = null,
        expenses: List<Expense> = emptyList()
    ): FinanceSummary {
        val filteredOrders = orders.filter { o ->
            val d = extractYmd(o.createdAt)
            val okFrom = from.isNullOrBlank() || d >= from
            val okTo = to.isNullOrBlank() || d <= to
            okFrom && okTo
        }

        val filteredExpenses = expenses.filter { e ->
            val d = e.expenseDate.ifBlank { extractYmd(e.createdAt) }
            val okFrom = from.isNullOrBlank() || d >= from
            val okTo = to.isNullOrBlank() || d <= to
            okFrom && okTo
        }

        var grossSubtotal = 0.0
        var netPaidRevenue = 0.0
        var pendingReceivable = 0.0
        var cancelledOrFailedAmount = 0.0
        var totalVoucherDiscount = 0.0
        var totalPointsDiscount = 0.0
        var totalDiscount = 0.0
        var totalTax = 0.0
        var totalDeliveryFee = 0.0
        var sepayReconciledAmount = 0.0

        var paidOrders = 0
        var pendingOrders = 0
        var cancelledOrders = 0
        var sepayReconciledCount = 0

        val methodAgg = linkedMapOf(
            "CASH" to doubleArrayOf(0.0, 0.0, 0.0, 0.0), // count, total, paid, pending
            "QR_TRANSFER" to doubleArrayOf(0.0, 0.0, 0.0, 0.0),
            "CARD" to doubleArrayOf(0.0, 0.0, 0.0, 0.0)
        )
        val typeAgg = linkedMapOf(
            "DELIVERY" to doubleArrayOf(0.0, 0.0),
            "TAKEAWAY" to doubleArrayOf(0.0, 0.0),
            "DINE_IN" to doubleArrayOf(0.0, 0.0)
        )
        val dailyAgg = sortedMapOf<String, DoubleArray>() // count, paidRev, pendingRev, discount, expense

        fun ensureDay(day: String): DoubleArray {
            return dailyAgg.getOrPut(day) { doubleArrayOf(0.0, 0.0, 0.0, 0.0, 0.0) }
        }

        for (o in filteredOrders) {
            val status = o.status.uppercase()
            val payStatus = o.paymentStatus.uppercase()
            val payMethod = o.paymentMethod.uppercase()
            val orderType = o.orderType.uppercase()
            val amount = o.totalAmount
            val day = extractYmd(o.createdAt).ifBlank { "2026-12-08" }
            val dArr = ensureDay(day)

            if (status == "CANCELLED" || payStatus == "FAILED") {
                cancelledOrders++
                cancelledOrFailedAmount += amount
                continue
            }

            grossSubtotal += o.subtotal
            totalVoucherDiscount += o.voucherDiscount
            totalPointsDiscount += o.pointsDiscount
            totalDiscount += o.discount
            totalTax += o.tax
            totalDeliveryFee += o.deliveryFee
            dArr[0] += 1.0
            dArr[3] += o.discount

            val mArr = methodAgg.getOrPut(payMethod) { doubleArrayOf(0.0, 0.0, 0.0, 0.0) }
            mArr[0] += 1.0
            mArr[1] += amount

            val tArr = typeAgg.getOrPut(orderType) { doubleArrayOf(0.0, 0.0) }
            tArr[0] += 1.0
            tArr[1] += amount

            if (payStatus == "PAID") {
                paidOrders++
                netPaidRevenue += amount
                mArr[2] += amount
                dArr[1] += amount
                if (o.sepayTransactionId != null) {
                    sepayReconciledCount++
                    sepayReconciledAmount += amount
                }
            } else {
                pendingOrders++
                pendingReceivable += amount
                mArr[3] += amount
                dArr[2] += amount
            }
        }

        var totalExpenses = 0.0
        var totalPurchaseCost = 0.0
        var totalOperatingCost = 0.0
        val expCatAgg = linkedMapOf<String, DoubleArray>()

        for (e in filteredExpenses) {
            totalExpenses += e.amount
            if (e.expenseType.equals("PURCHASE", ignoreCase = true)) {
                totalPurchaseCost += e.amount
            } else {
                totalOperatingCost += e.amount
            }
            val catArr = expCatAgg.getOrPut(e.category.uppercase()) { doubleArrayOf(0.0, 0.0) }
            catArr[0] += 1.0
            catArr[1] += e.amount

            val day = e.expenseDate.ifBlank { extractYmd(e.createdAt).ifBlank { "2026-12-08" } }
            ensureDay(day)[4] += e.amount
        }

        val activeCount = paidOrders + pendingOrders
        val avgOrderValue = if (activeCount > 0) round((netPaidRevenue + pendingReceivable) / activeCount) else 0.0

        return FinanceSummary(
            grossSubtotal = grossSubtotal,
            netPaidRevenue = netPaidRevenue,
            pendingReceivable = pendingReceivable,
            cancelledOrFailedAmount = cancelledOrFailedAmount,
            totalVoucherDiscount = totalVoucherDiscount,
            totalPointsDiscount = totalPointsDiscount,
            totalDiscount = totalDiscount,
            totalTax = totalTax,
            totalDeliveryFee = totalDeliveryFee,
            averageOrderValue = avgOrderValue,
            totalExpenses = totalExpenses,
            totalPurchaseCost = totalPurchaseCost,
            totalOperatingCost = totalOperatingCost,
            netProfit = netPaidRevenue - totalExpenses,
            totalOrders = filteredOrders.size,
            paidOrders = paidOrders,
            pendingOrders = pendingOrders,
            cancelledOrders = cancelledOrders,
            sepayReconciledCount = sepayReconciledCount,
            sepayReconciledAmount = sepayReconciledAmount,
            paymentMethodBreakdown = methodAgg.map { (k, v) ->
                PaymentMethodStat(k, v[0].toInt(), v[1], v[2], v[3])
            },
            orderTypeBreakdown = typeAgg.map { (k, v) ->
                OrderTypeStat(k, v[0].toInt(), v[1])
            },
            expenseCategoryBreakdown = expCatAgg.map { (k, v) ->
                ExpenseCategoryStat(k, v[0].toInt(), v[1])
            },
            dailyRevenue = dailyAgg.map { (date, v) ->
                DailyRevenuePoint(date, v[0].toInt(), v[1], v[2], v[3], v[4])
            }
        )
    }

    fun buildTradingLedger(orders: List<Order>, expenses: List<Expense>): List<TradingEntry> {
        val sales = orders.filter { !it.status.equals("CANCELLED", true) }.map { o ->
            TradingEntry(
                id = "sale_${o.id}",
                flowType = "SALE",
                refCode = o.orderNumber,
                partner = o.customerName,
                detail = "${o.items.size} món • ${o.orderType} (${o.paymentMethod})",
                amount = o.totalAmount,
                date = extractYmd(o.createdAt),
                paymentStatus = o.paymentStatus
            )
        }
        val costs = expenses.map { e ->
            val flow = if (e.expenseType.equals("PURCHASE", true)) "PURCHASE" else "OPERATING"
            TradingEntry(
                id = "exp_${e.id}",
                flowType = flow,
                refCode = e.referenceCode ?: e.id,
                partner = e.vendor ?: "ChickenFun Internal",
                detail = "${e.title} (${e.category})",
                amount = e.amount,
                date = e.expenseDate
            )
        }
        return (sales + costs).sortedByDescending { it.date }
    }
}
