package com.chickenfun.mobile.data.model

enum class LanguageCode(val code: String, val label: String) {
    VI("vi", "Tiếng Việt"),
    EN("en", "English"),
    KO("ko", "한국어")
}

enum class AppRole(val routeKey: String) {
    CUSTOMER("customer"),
    SELLER("seller"),
    ADMIN("admin"),
    ACCOUNTANT("accountant")
}

enum class CustomerTab {
    MENU,
    CART,
    ORDERS,
    VOUCHERS,
    PROFILE
}

data class MultiLangText(
    val vi: String = "",
    val en: String = "",
    val ko: String = ""
) {
    fun localized(lang: LanguageCode): String = when (lang) {
        LanguageCode.VI -> vi.ifBlank { en.ifBlank { ko } }
        LanguageCode.EN -> en.ifBlank { vi.ifBlank { ko } }
        LanguageCode.KO -> ko.ifBlank { en.ifBlank { vi } }
    }
}

data class User(
    val id: Long = 0,
    val publicId: String = "",
    val googleId: String? = null,
    val email: String = "",
    val name: String = "",
    val avatarUrl: String = "",
    val points: Int = 0,
    val phone: String? = null,
    val address: String? = null,
    val role: String = "customer",
    val createdAt: String = ""
)

data class DeliveryAddress(
    val id: Long = 0,
    val publicId: String = "",
    val userId: Long = 0,
    val userPublicId: String = "",
    val recipientName: String = "",
    val phoneNumber: String = "",
    val addressLine: String = "",
    val ward: String? = null,
    val district: String? = null,
    val city: String? = null,
    val label: String = "HOME", // HOME | OFFICE | OTHER
    val isDefault: Boolean = false,
    val notes: String? = null,
    val createdAt: String = ""
)

data class Voucher(
    val id: Long = 0,
    val publicId: String = "",
    val code: String = "",
    val title: MultiLangText = MultiLangText(),
    val description: MultiLangText = MultiLangText(),
    val discountType: String = "FIXED", // PERCENT | FIXED
    val discountValue: Double = 0.0,
    val minOrderAmount: Double = 0.0,
    val maxDiscount: Double? = null,
    val pointsCost: Int = 0,
    val isActive: Boolean = true,
    val expiresAt: String? = null
)

data class Category(
    val id: String = "",
    val publicId: String = "",
    val code: String = "",
    val name: MultiLangText = MultiLangText(),
    val icon: String = "Utensils",
    val sortOrder: Int = 0,
    val isActive: Boolean = true
)

data class Product(
    val id: String = "",
    val publicId: String = "",
    val categoryId: String = "",
    val code: String = "",
    val name: MultiLangText = MultiLangText(),
    val description: MultiLangText = MultiLangText(),
    val price: Double = 0.0,
    val imageUrl: String = "",
    val isSpicy: Boolean = false,
    val isCombo: Boolean = false,
    val inStock: Boolean = true,
    val calories: Int? = null
)

data class CartCustomization(
    val spiceLevel: String = "original", // original | medium | extraHot
    val size: String = "regular", // regular | large
    val side: String = "none", // none | fries | pie
    val drink: String = "pepsi", // pepsi | sevenUp | peachTea
    val customerNote: String = ""
)

data class CartItem(
    val cartItemId: String,
    val productId: String,
    val productPublicId: String,
    val product: Product,
    val quantity: Int,
    val customization: CartCustomization = CartCustomization(),
    val unitPrice: Double,
    val totalPrice: Double
)

data class OrderItem(
    val id: String = "",
    val productId: String = "",
    val productPublicId: String = "",
    val productName: MultiLangText = MultiLangText(),
    val unitPrice: Double = 0.0,
    val quantity: Int = 1,
    val customizationNote: String? = null,
    val totalPrice: Double = 0.0
)

data class Order(
    val id: String = "",
    val publicId: String = "",
    val orderNumber: String = "",
    val orderType: String = "DELIVERY", // DELIVERY | DINE_IN | TAKEAWAY
    val userId: Long? = null,
    val userPublicId: String? = null,
    val customerName: String = "",
    val customerPhone: String? = null,
    val deliveryAddress: String? = null,
    val customerNote: String? = null,
    val items: List<OrderItem> = emptyList(),
    val subtotal: Double = 0.0,
    val tax: Double = 0.0,
    val deliveryFee: Double = 0.0,
    val discount: Double = 0.0,
    val voucherCode: String? = null,
    val voucherDiscount: Double = 0.0,
    val pointsUsed: Int = 0,
    val pointsDiscount: Double = 0.0,
    val pointsEarned: Int = 0,
    val totalAmount: Double = 0.0,
    val status: String = "PENDING", // PENDING | PREPARING | READY | DELIVERING | COMPLETED | CANCELLED
    val paymentMethod: String = "CASH", // CASH | QR_TRANSFER | CARD
    val paymentStatus: String = "PENDING", // PENDING | PAID | FAILED
    val paymentCode: String? = null,
    val sepayTransactionId: Long? = null,
    val paidAt: String? = null,
    val cashierName: String? = null,
    val createdAt: String = "",
    val updatedAt: String = ""
)

data class CreateOrderItemRequest(
    val productPublicId: String,
    val productName: MultiLangText,
    val unitPrice: Double,
    val quantity: Int,
    val customizationNote: String? = null,
    val totalPrice: Double
)

data class CreateOrderRequest(
    val orderType: String,
    val userPublicId: String? = null,
    val customerName: String,
    val customerPhone: String? = null,
    val deliveryAddress: String? = null,
    val customerNote: String? = null,
    val items: List<CreateOrderItemRequest>,
    val subtotal: Double,
    val tax: Double,
    val deliveryFee: Double,
    val discount: Double,
    val voucherCode: String? = null,
    val voucherDiscount: Double = 0.0,
    val pointsUsed: Int = 0,
    val pointsDiscount: Double = 0.0,
    val pointsEarned: Int = 0,
    val totalAmount: Double,
    val status: String? = null,
    val paymentMethod: String,
    val paymentStatus: String,
    val cashierName: String? = null
)

data class SepayConfig(
    val bankCode: String = "MBBank",
    val accountNumber: String = "VQRQALYXL6596",
    val accountName: String = "NGUYEN HOANG THAI VINH",
    val enabled: Boolean = true,
    val qrBaseUrl: String = "https://qr.sepay.vn/img"
)

data class Expense(
    val id: String = "",
    val title: String = "",
    val category: String = "INGREDIENTS", // INGREDIENTS | PACKAGING | UTILITIES | STAFF | RENT | MARKETING | OTHER
    val expenseType: String = "OPERATING", // PURCHASE | OPERATING
    val amount: Double = 0.0,
    val vendor: String? = null,
    val paymentMethod: String = "CASH",
    val referenceCode: String? = null,
    val expenseDate: String = "",
    val note: String? = null,
    val createdBy: String? = null,
    val createdAt: String? = null
)

data class CreateExpenseRequest(
    val title: String,
    val category: String,
    val expenseType: String,
    val amount: Double,
    val vendor: String? = null,
    val paymentMethod: String = "CASH",
    val referenceCode: String? = null,
    val expenseDate: String,
    val note: String? = null,
    val createdBy: String? = null
)

data class PaymentMethodStat(
    val paymentMethod: String,
    val orderCount: Int,
    val totalAmount: Double,
    val paidAmount: Double,
    val pendingAmount: Double
)

data class OrderTypeStat(
    val orderType: String,
    val orderCount: Int,
    val totalAmount: Double
)

data class ExpenseCategoryStat(
    val category: String,
    val count: Int,
    val totalAmount: Double
)

data class DailyRevenuePoint(
    val date: String,
    val orderCount: Int,
    val paidRevenue: Double,
    val pendingRevenue: Double,
    val discountTotal: Double,
    val expenseTotal: Double
)

data class FinanceSummary(
    val grossSubtotal: Double,
    val netPaidRevenue: Double,
    val pendingReceivable: Double,
    val cancelledOrFailedAmount: Double,
    val totalVoucherDiscount: Double,
    val totalPointsDiscount: Double,
    val totalDiscount: Double,
    val totalTax: Double,
    val totalDeliveryFee: Double,
    val averageOrderValue: Double,
    val totalExpenses: Double,
    val totalPurchaseCost: Double,
    val totalOperatingCost: Double,
    val netProfit: Double,
    val totalOrders: Int,
    val paidOrders: Int,
    val pendingOrders: Int,
    val cancelledOrders: Int,
    val sepayReconciledCount: Int,
    val sepayReconciledAmount: Double,
    val paymentMethodBreakdown: List<PaymentMethodStat>,
    val orderTypeBreakdown: List<OrderTypeStat>,
    val expenseCategoryBreakdown: List<ExpenseCategoryStat>,
    val dailyRevenue: List<DailyRevenuePoint>
)

data class ApiResponse<T>(
    val status: Int = 200,
    val message: String? = null,
    val data: T? = null,
    val timestamp: String? = null
)

data class PageWrapper<T>(
    val content: List<T> = emptyList(),
    val pageNumber: Int = 1,
    val size: Int = 10,
    val totalElements: Long = 0,
    val totalPages: Int = 1
)

data class StaffLoginRequest(
    val email: String,
    val password: String,
    val requiredRole: String
)

data class GoogleAuthRequest(
    val email: String? = null,
    val name: String? = null,
    val avatarUrl: String? = null,
    val googleId: String? = null,
    val idToken: String? = null,
    val mode: String? = null
)

data class SendOtpRequest(
    val phone: String,
    val name: String? = null,
    val type: String? = "GENERAL"
)

data class SendOtpResponse(
    val success: Boolean = true,
    val cooldownSeconds: Int = 60,
    val expiresInSeconds: Int = 300,
    val debugOtp: String? = null,
    val message: String = ""
)

data class VerifyOtpRequest(
    val phone: String,
    val otp: String,
    val name: String? = null,
    val type: String? = "GENERAL"
)

data class CreateStaffAccountRequest(
    val email: String,
    val name: String,
    val password: String,
    val phone: String? = null,
    val address: String? = null,
    val role: String
)

data class UpdateStaffRoleRequest(
    val role: String
)

data class UpdatePointsRequest(
    val pointsDelta: Int,
    val reason: String? = null
)

data class VoucherValidationResult(
    val valid: Boolean,
    val message: String,
    val discountAmount: Double,
    val voucher: Voucher? = null
)

data class TradingEntry(
    val id: String,
    val flowType: String, // SALE | PURCHASE | OPERATING
    val refCode: String,
    val partner: String,
    val detail: String,
    val amount: Double,
    val date: String,
    val paymentStatus: String? = null
)
