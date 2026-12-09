package com.chickenfun.mobile

import com.chickenfun.mobile.data.mock.MockRepository
import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.data.model.Expense
import com.chickenfun.mobile.data.model.GoogleAuthRequest
import com.chickenfun.mobile.data.model.Order
import com.chickenfun.mobile.data.model.SepayConfig
import com.chickenfun.mobile.data.model.User
import com.chickenfun.mobile.data.model.Voucher
import com.chickenfun.mobile.util.FinanceUtils
import com.chickenfun.mobile.util.FormatUtils
import com.chickenfun.mobile.util.NormalizedRole
import com.chickenfun.mobile.util.RbacUtils
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ChickenFunMobileTests {

    @Test
    fun rbac_customerStorefront_allowsOnlyGuestCustomerAndAdmin() {
        assertTrue(RbacUtils.canRoleAccessPortal(null, AppRole.CUSTOMER, isAuthenticated = false))
        assertTrue(RbacUtils.canRoleAccessPortal("customer", AppRole.CUSTOMER, isAuthenticated = true))
        assertTrue(RbacUtils.canRoleAccessPortal("admin", AppRole.CUSTOMER, isAuthenticated = true))
        assertFalse(RbacUtils.canRoleAccessPortal("seller", AppRole.CUSTOMER, isAuthenticated = true))
        assertFalse(RbacUtils.canRoleAccessPortal("accountant", AppRole.CUSTOMER, isAuthenticated = true))
    }

    @Test
    fun rbac_staffPortals_requireExactMatchingRole() {
        assertFalse(RbacUtils.canRoleAccessPortal(null, AppRole.ADMIN, isAuthenticated = false))
        assertFalse(RbacUtils.canRoleAccessPortal("customer", AppRole.ADMIN, isAuthenticated = true))
        assertFalse(RbacUtils.canRoleAccessPortal("seller", AppRole.ADMIN, isAuthenticated = true))
        assertTrue(RbacUtils.canRoleAccessPortal("admin", AppRole.ADMIN, isAuthenticated = true))

        assertFalse(RbacUtils.canRoleAccessPortal("admin", AppRole.SELLER, isAuthenticated = true))
        assertTrue(RbacUtils.canRoleAccessPortal("seller", AppRole.SELLER, isAuthenticated = true))
        assertTrue(RbacUtils.canRoleAccessPortal("STAFF_POS", AppRole.SELLER, isAuthenticated = true))

        assertFalse(RbacUtils.canRoleAccessPortal("admin", AppRole.ACCOUNTANT, isAuthenticated = true))
        assertTrue(RbacUtils.canRoleAccessPortal("accountant", AppRole.ACCOUNTANT, isAuthenticated = true))
    }

    @Test
    fun rbac_headerResolution_defaultsToCustomerWhenNull() {
        assertEquals(NormalizedRole.CUSTOMER, RbacUtils.resolveHeaderRoleFromUser(null))
        assertEquals(NormalizedRole.ADMIN, RbacUtils.resolveHeaderRoleFromUser(User(role = "admin")))
        assertEquals(NormalizedRole.ACCOUNTANT, RbacUtils.resolveHeaderRoleFromUser(User(role = "accountant")))
    }

    @Test
    fun rbac_assignableStaffRoles_rejectCustomer() {
        assertTrue(RbacUtils.isAssignableStaffRole("SELLER"))
        assertTrue(RbacUtils.isAssignableStaffRole("ACCOUNTANT"))
        assertTrue(RbacUtils.isAssignableStaffRole("ADMIN"))
        assertFalse(RbacUtils.isAssignableStaffRole("CUSTOMER"))
    }

    @Test
    fun phoneValidation_acceptsValidVietnameseNumbers() {
        assertTrue(FormatUtils.isValidVietnamesePhone("0912345678"))
        assertTrue(FormatUtils.isValidVietnamesePhone("+84912345678"))
        assertTrue(FormatUtils.isValidVietnamesePhone("84387654321"))
        assertFalse(FormatUtils.isValidVietnamesePhone("0123456789"))
        assertFalse(FormatUtils.isValidVietnamesePhone("09123"))
    }

    @Test
    fun voucherAndOrderTotal_calculationsAreAccurate() {
        val welcome = Voucher(
            code = "WELCOME20",
            discountType = "PERCENT",
            discountValue = 20.0,
            minOrderAmount = 120000.0,
            maxDiscount = 40000.0
        )
        assertEquals(0.0, FinanceUtils.calculateVoucherDiscount(welcome, 100000.0), 0.01)
        assertEquals(30000.0, FinanceUtils.calculateVoucherDiscount(welcome, 150000.0), 0.01)
        assertEquals(40000.0, FinanceUtils.calculateVoucherDiscount(welcome, 300000.0), 0.01)

        // Delivery fee 15,000 + 8% tax on discounted subtotal
        val total = FinanceUtils.calculateOrderTotal(
            subtotal = 200000.0,
            orderType = "DELIVERY",
            voucherDiscount = 40000.0,
            pointsUsed = 10000
        )
        // Discounted = 150,000; tax = 12,000; shipping = 15,000 -> 177,000
        assertEquals(177000.0, total, 0.01)
        assertEquals(8850, FinanceUtils.calculateEarnedPoints(total))
    }

    @Test
    fun financeSummary_calculatesNetProfitAndExpenses() {
        val orders = listOf(
            Order(id = "1", orderNumber = "O1", status = "COMPLETED", paymentStatus = "PAID", paymentMethod = "QR_TRANSFER", totalAmount = 300000.0, subtotal = 280000.0, sepayTransactionId = 101L, createdAt = "2026-12-08T10:00:00Z"),
            Order(id = "2", orderNumber = "O2", status = "PENDING", paymentStatus = "PENDING", paymentMethod = "CASH", totalAmount = 120000.0, subtotal = 110000.0, createdAt = "2026-12-08T11:00:00Z"),
            Order(id = "3", orderNumber = "O3", status = "CANCELLED", paymentStatus = "FAILED", paymentMethod = "CASH", totalAmount = 90000.0, subtotal = 85000.0, createdAt = "2026-12-08T12:00:00Z")
        )
        val expenses = listOf(
            Expense(id = "e1", title = "Chicken", category = "INGREDIENTS", expenseType = "PURCHASE", amount = 100000.0, expenseDate = "2026-12-08"),
            Expense(id = "e2", title = "Electric", category = "UTILITIES", expenseType = "OPERATING", amount = 50000.0, expenseDate = "2026-12-08")
        )
        val summary = FinanceUtils.computeFinanceSummaryFromOrders(orders, expenses = expenses)
        assertEquals(300000.0, summary.netPaidRevenue, 0.01)
        assertEquals(120000.0, summary.pendingReceivable, 0.01)
        assertEquals(90000.0, summary.cancelledOrFailedAmount, 0.01)
        assertEquals(150000.0, summary.totalExpenses, 0.01)
        assertEquals(100000.0, summary.totalPurchaseCost, 0.01)
        assertEquals(50000.0, summary.totalOperatingCost, 0.01)
        assertEquals(150000.0, summary.netProfit, 0.01)
        assertEquals(1, summary.sepayReconciledCount)
    }

    @Test
    fun sepayQrUrl_formatsParametersCorrectly() {
        val cfg = SepayConfig(bankCode = "MBBank", accountNumber = "VQRQALYXL6596", qrBaseUrl = "https://qr.sepay.vn/img")
        val url = FormatUtils.buildSepayQrUrl(cfg, 185000.0, "CF20261209001")
        assertTrue(url.contains("acc=VQRQALYXL6596"))
        assertTrue(url.contains("bank=MBBank"))
        assertTrue(url.contains("amount=185000"))
        assertTrue(url.contains("des=CF20261209001"))
    }

    @Test
    fun mockRepository_googleRegisterEnforcesModeAndGrantsBonus() {
        val created = MockRepository.loginWithGoogle(
            GoogleAuthRequest(email = "kotlin.new@gmail.com", name = "Kotlin Tester", mode = "REGISTER")
        )
        assertEquals("customer", created.role)
        assertEquals(5000, created.points)

        val logged = MockRepository.loginWithGoogle(
            GoogleAuthRequest(email = "kotlin.new@gmail.com", mode = "LOGIN")
        )
        assertEquals(created.publicId, logged.publicId)
    }
}
