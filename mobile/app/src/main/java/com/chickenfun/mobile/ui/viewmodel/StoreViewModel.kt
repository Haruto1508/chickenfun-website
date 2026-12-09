package com.chickenfun.mobile.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.chickenfun.mobile.data.mock.MockRepository
import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.data.model.CartCustomization
import com.chickenfun.mobile.data.model.CartItem
import com.chickenfun.mobile.data.model.Category
import com.chickenfun.mobile.data.model.CreateExpenseRequest
import com.chickenfun.mobile.data.model.CreateOrderItemRequest
import com.chickenfun.mobile.data.model.CreateOrderRequest
import com.chickenfun.mobile.data.model.CreateStaffAccountRequest
import com.chickenfun.mobile.data.model.CustomerTab
import com.chickenfun.mobile.data.model.DeliveryAddress
import com.chickenfun.mobile.data.model.Expense
import com.chickenfun.mobile.data.model.GoogleAuthRequest
import com.chickenfun.mobile.data.model.LanguageCode
import com.chickenfun.mobile.data.model.Order
import com.chickenfun.mobile.data.model.Product
import com.chickenfun.mobile.data.model.SepayConfig
import com.chickenfun.mobile.data.model.User
import com.chickenfun.mobile.data.model.Voucher
import com.chickenfun.mobile.data.remote.NetworkClient
import com.chickenfun.mobile.data.repository.ChickenFunRepository
import com.chickenfun.mobile.util.FinanceUtils
import com.chickenfun.mobile.util.RbacUtils
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.Instant
import java.util.UUID
import kotlin.math.min
import kotlin.math.round

data class StoreUiState(
    val portalRole: AppRole = AppRole.CUSTOMER,
    val customerTab: CustomerTab = CustomerTab.MENU,
    val language: LanguageCode = LanguageCode.VI,
    val isMockMode: Boolean = true,
    val apiBaseUrl: String = NetworkClient.DEFAULT_EMULATOR_API_URL,
    val currentUser: User? = MockRepository.customerUsers.firstOrNull(),
    val categories: List<Category> = emptyList(),
    val products: List<Product> = emptyList(),
    val orders: List<Order> = emptyList(),
    val vouchers: List<Voucher> = emptyList(),
    val addresses: List<DeliveryAddress> = emptyList(),
    val expenses: List<Expense> = emptyList(),
    val staffAccounts: List<User> = emptyList(),
    val sepayConfig: SepayConfig = MockRepository.sepayConfig,
    val selectedCategoryId: String = "all",
    val selectedQuickFilter: String = "all", // all | spicy | combo
    val searchQuery: String = "",
    val selectedProduct: Product? = null,
    val activeOrder: Order? = null,
    val cart: List<CartItem> = emptyList(),
    val appliedVoucher: Voucher? = null,
    val pointsToUse: Int = 0,
    val selectedAddressId: Long? = null,
    val isAuthScreenOpen: Boolean = false,
    val authInitialRegister: Boolean = false,
    val isPortalSwitcherOpen: Boolean = false,
    val isLoading: Boolean = false,
    val toastMessage: String? = null,
    val toastIsError: Boolean = false
) {
    val cartItemCount: Int get() = cart.sumOf { it.quantity }
    val cartSubtotal: Double get() = cart.sumOf { it.totalPrice }
    val voucherDiscountAmount: Double get() = FinanceUtils.calculateVoucherDiscount(appliedVoucher, cartSubtotal)
    val pointsDiscountAmount: Double
        get() = min(pointsToUse.toDouble(), (cartSubtotal - voucherDiscountAmount).coerceAtLeast(0.0))
    val totalDiscount: Double get() = voucherDiscountAmount + pointsDiscountAmount
}

class StoreViewModel(
    private val repository: ChickenFunRepository = ChickenFunRepository()
) : ViewModel() {

    private val _uiState = MutableStateFlow(StoreUiState())
    val uiState: StateFlow<StoreUiState> = _uiState.asStateFlow()

    init {
        NetworkClient.setCurrentUserProvider { _uiState.value.currentUser }
        refreshAllData()
    }

    fun showToast(message: String, isError: Boolean = false) {
        _uiState.update { it.copy(toastMessage = message, toastIsError = isError) }
    }

    fun clearToast() {
        _uiState.update { it.copy(toastMessage = null) }
    }

    fun setLanguage(lang: LanguageCode) {
        _uiState.update { it.copy(language = lang) }
    }

    fun toggleMockMode(enabled: Boolean? = null) {
        val next = enabled ?: !_uiState.value.isMockMode
        _uiState.update { it.copy(isMockMode = next) }
        refreshAllData()
        showToast(if (next) "Đã bật Mock Data nội bộ" else "Đã chuyển sang Live API Gateway")
    }

    fun updateApiBaseUrl(url: String) {
        val trimmed = url.trim()
        if (trimmed.isNotBlank()) {
            repository.updateBaseUrl(trimmed)
            _uiState.update { it.copy(apiBaseUrl = trimmed) }
            showToast("Đã cập nhật API Gateway URL")
        }
    }

    fun switchPortalRole(target: AppRole) {
        _uiState.update {
            it.copy(
                portalRole = target,
                isPortalSwitcherOpen = false,
                selectedProduct = null
            )
        }
        val state = _uiState.value
        if (target == AppRole.ADMIN && RbacUtils.canRoleAccessPortal(state.currentUser?.role, AppRole.ADMIN, state.currentUser != null)) {
            loadStaffAccounts()
        }
        if (target != AppRole.CUSTOMER && RbacUtils.canRoleAccessPortal(state.currentUser?.role, target, state.currentUser != null)) {
            refreshOrdersAndExpenses()
        }
    }

    fun setPortalSwitcherOpen(open: Boolean) {
        _uiState.update { it.copy(isPortalSwitcherOpen = open) }
    }

    fun setCustomerTab(tab: CustomerTab) {
        _uiState.update { it.copy(customerTab = tab, selectedProduct = null, activeOrder = null) }
    }

    fun openProductDetail(product: Product) {
        _uiState.update { it.copy(selectedProduct = product) }
    }

    fun closeProductDetail() {
        _uiState.update { it.copy(selectedProduct = null) }
    }

    fun openActiveOrder(order: Order?) {
        _uiState.update { it.copy(activeOrder = order) }
    }

    fun setCategoryFilter(catId: String) {
        _uiState.update { it.copy(selectedCategoryId = catId) }
    }

    fun setQuickFilter(filter: String) {
        _uiState.update { it.copy(selectedQuickFilter = filter) }
    }

    fun setSearchQuery(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun openAuthScreen(registerMode: Boolean = false) {
        _uiState.update { it.copy(isAuthScreenOpen = true, authInitialRegister = registerMode) }
    }

    fun closeAuthScreen() {
        _uiState.update { it.copy(isAuthScreenOpen = false) }
    }

    fun refreshAllData() {
        val mock = _uiState.value.isMockMode
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            val cats = repository.getCategories(mock)
            val prods = repository.getProducts(mock)
            val vchs = repository.getVouchers(mock)
            val ords = repository.getOrders(mock)
            val exps = repository.getExpenses(mock)
            val sepay = repository.getSepayConfig(mock)
            val addrs = repository.getAddresses(mock, _uiState.value.currentUser?.publicId)
            val staff = if (RbacUtils.normalizeRole(_uiState.value.currentUser?.role) == com.chickenfun.mobile.util.NormalizedRole.ADMIN) {
                repository.listStaffAccounts(mock)
            } else {
                emptyList()
            }
            val defaultAddrId = addrs.firstOrNull { it.isDefault }?.id ?: addrs.firstOrNull()?.id
            _uiState.update {
                it.copy(
                    categories = cats,
                    products = prods,
                    vouchers = vchs,
                    orders = ords,
                    expenses = exps,
                    sepayConfig = sepay,
                    addresses = addrs,
                    staffAccounts = staff,
                    selectedAddressId = it.selectedAddressId ?: defaultAddrId,
                    isLoading = false
                )
            }
        }
    }

    fun refreshOrdersAndExpenses() {
        val mock = _uiState.value.isMockMode
        viewModelScope.launch {
            val ords = repository.getOrders(mock)
            val exps = repository.getExpenses(mock)
            val sepay = repository.getSepayConfig(mock)
            _uiState.update { it.copy(orders = ords, expenses = exps, sepayConfig = sepay) }
        }
    }

    // Auth Actions
    suspend fun loginStaff(email: String, password: String, requiredRole: String): Result<User> {
        return try {
            val user = repository.loginStaff(_uiState.value.isMockMode, email, password, requiredRole)
            _uiState.update { it.copy(currentUser = user, isAuthScreenOpen = false) }
            showToast("Đăng nhập thành công (${user.role.uppercase()})")
            refreshOrdersAndExpenses()
            if (requiredRole.equals("ADMIN", ignoreCase = true)) loadStaffAccounts()
            Result.success(user)
        } catch (ex: Exception) {
            Result.failure(ex)
        }
    }

    suspend fun sendOtp(phone: String, name: String?, type: String?): Result<String?> {
        return try {
            val res = repository.sendOtp(_uiState.value.isMockMode, phone, name, type)
            if (!res.debugOtp.isNullOrBlank()) {
                showToast("Mã OTP thử nghiệm: ${res.debugOtp}")
            }
            Result.success(res.debugOtp)
        } catch (ex: Exception) {
            Result.failure(ex)
        }
    }

    suspend fun verifyOtp(phone: String, otp: String, name: String?, type: String?): Result<User> {
        return try {
            val user = repository.verifyOtp(_uiState.value.isMockMode, phone, otp, name, type)
            val addrs = repository.getAddresses(_uiState.value.isMockMode, user.publicId)
            _uiState.update {
                it.copy(
                    currentUser = user,
                    addresses = addrs,
                    selectedAddressId = addrs.firstOrNull { a -> a.isDefault }?.id ?: addrs.firstOrNull()?.id,
                    isAuthScreenOpen = false
                )
            }
            showToast("Chào mừng ${user.name}!")
            Result.success(user)
        } catch (ex: Exception) {
            Result.failure(ex)
        }
    }

    suspend fun loginWithGoogle(email: String, name: String?, avatarUrl: String?, mode: String?): Result<User> {
        return try {
            val user = repository.loginWithGoogle(
                _uiState.value.isMockMode,
                GoogleAuthRequest(email = email, name = name, avatarUrl = avatarUrl, mode = mode)
            )
            val addrs = repository.getAddresses(_uiState.value.isMockMode, user.publicId)
            _uiState.update {
                it.copy(
                    currentUser = user,
                    addresses = addrs,
                    selectedAddressId = addrs.firstOrNull { a -> a.isDefault }?.id ?: addrs.firstOrNull()?.id,
                    isAuthScreenOpen = false
                )
            }
            showToast("Đăng nhập Google thành công!")
            Result.success(user)
        } catch (ex: Exception) {
            Result.failure(ex)
        }
    }

    fun logout() {
        _uiState.update {
            it.copy(
                currentUser = null,
                appliedVoucher = null,
                pointsToUse = 0,
                staffAccounts = emptyList()
            )
        }
        showToast("Đã đăng xuất tài khoản")
    }

    // Cart Operations
    fun addToCart(product: Product, quantity: Int = 1, customization: CartCustomization = CartCustomization()) {
        val extra = (if (customization.spiceLevel == "extraHot") 5000.0 else 0.0) +
            (if (customization.drink == "peachTea") 5000.0 else 0.0) +
            (if (customization.side == "pie") 15000.0 else 0.0)
        val unitPrice = product.price + extra

        _uiState.update { state ->
            val currentCart = state.cart.toMutableList()
            val idx = currentCart.indexOfFirst { it.productId == product.id && it.customization == customization }
            if (idx >= 0) {
                val existing = currentCart[idx]
                val nextQty = existing.quantity + quantity
                currentCart[idx] = existing.copy(quantity = nextQty, totalPrice = nextQty * unitPrice)
            } else {
                currentCart.add(
                    CartItem(
                        cartItemId = "ci_${UUID.randomUUID().toString().take(6)}",
                        productId = product.id,
                        productPublicId = product.publicId,
                        product = product,
                        quantity = quantity,
                        customization = customization,
                        unitPrice = unitPrice,
                        totalPrice = unitPrice * quantity
                    )
                )
            }
            state.copy(cart = currentCart)
        }
        showToast("Đã thêm ${product.name.localized(_uiState.value.language)} vào giỏ")
    }

    fun updateCartItemQty(cartItemId: String, delta: Int) {
        _uiState.update { state ->
            val updated = state.cart.mapNotNull { item ->
                if (item.cartItemId == cartItemId) {
                    val nextQty = item.quantity + delta
                    if (nextQty <= 0) null else item.copy(quantity = nextQty, totalPrice = nextQty * item.unitPrice)
                } else item
            }
            state.copy(cart = updated)
        }
    }

    fun clearCart() {
        _uiState.update { it.copy(cart = emptyList(), appliedVoucher = null, pointsToUse = 0) }
    }

    fun applyVoucherCode(code: String) {
        val trimmed = code.trim().uppercase()
        val state = _uiState.value
        val v = state.vouchers.find { it.code.equals(trimmed, true) }
        if (v == null) {
            showToast("Mã voucher không tồn tại", true)
            return
        }
        if (state.cartSubtotal < v.minOrderAmount) {
            showToast("Đơn chưa đạt mức tối thiểu của voucher", true)
            return
        }
        _uiState.update { it.copy(appliedVoucher = v) }
        showToast("Áp dụng mã ${v.code} thành công!")
    }

    fun removeVoucher() {
        _uiState.update { it.copy(appliedVoucher = null) }
    }

    fun setPointsToUse(points: Int) {
        val maxPts = _uiState.value.currentUser?.points ?: 0
        _uiState.update { it.copy(pointsToUse = points.coerceIn(0, maxPts)) }
    }

    fun selectAddress(addressId: Long) {
        _uiState.update { it.copy(selectedAddressId = addressId) }
    }

    fun addAddress(recipient: String, phone: String, line: String, district: String, city: String, label: String) {
        val user = _uiState.value.currentUser ?: return
        val newAddr = DeliveryAddress(
            id = (_uiState.value.addresses.maxOfOrNull { it.id } ?: 0L) + 1L,
            publicId = "addr_${UUID.randomUUID().toString().take(6)}",
            userId = user.id,
            userPublicId = user.publicId,
            recipientName = recipient.trim(),
            phoneNumber = phone.trim(),
            addressLine = line.trim(),
            district = district.trim(),
            city = city.trim(),
            label = label,
            isDefault = _uiState.value.addresses.isEmpty(),
            createdAt = Instant.now().toString()
        )
        MockRepository.addresses.add(newAddr)
        _uiState.update { it.copy(addresses = it.addresses + newAddr, selectedAddressId = newAddr.id) }
        showToast("Đã thêm địa chỉ giao hàng mới")
    }

    fun placeCustomerOrder(
        orderType: String,
        paymentMethod: String,
        customerName: String,
        customerPhone: String,
        deliveryAddress: String?,
        note: String?
    ) {
        val state = _uiState.value
        if (state.cart.isEmpty()) return
        val subtotal = state.cartSubtotal
        val vDiscount = state.voucherDiscountAmount
        val pUsed = state.pointsDiscountAmount.toInt()
        val totalDiscount = min(subtotal, vDiscount + pUsed)
        val discountedSub = (subtotal - totalDiscount).coerceAtLeast(0.0)
        val fee = if (orderType == "DELIVERY" && subtotal > 0) 15000.0 else 0.0
        val tax = round(discountedSub * 0.08)
        val total = (discountedSub + fee + tax).coerceAtLeast(0.0)
        val earned = FinanceUtils.calculateEarnedPoints(total)

        val request = CreateOrderRequest(
            orderType = orderType,
            userPublicId = state.currentUser?.publicId,
            customerName = customerName.ifBlank { state.currentUser?.name ?: "Khách hàng" },
            customerPhone = customerPhone,
            deliveryAddress = if (orderType == "DELIVERY") deliveryAddress else null,
            customerNote = note,
            items = state.cart.map {
                val cNote = buildString {
                    append(it.customization.spiceLevel)
                    append(", ").append(it.customization.size)
                    if (it.customization.side != "none") append(", ").append(it.customization.side)
                    append(", ").append(it.customization.drink)
                    if (it.customization.customerNote.isNotBlank()) append(" (${it.customization.customerNote})")
                }
                CreateOrderItemRequest(it.productPublicId, it.product.name, it.unitPrice, it.quantity, cNote, it.totalPrice)
            },
            subtotal = subtotal,
            tax = tax,
            deliveryFee = fee,
            discount = totalDiscount,
            voucherCode = state.appliedVoucher?.code,
            voucherDiscount = vDiscount,
            pointsUsed = pUsed,
            pointsDiscount = pUsed.toDouble(),
            pointsEarned = earned,
            totalAmount = total,
            status = "PENDING",
            paymentMethod = paymentMethod,
            paymentStatus = if (paymentMethod == "QR_TRANSFER") "PENDING" else "PAID",
            cashierName = "Mobile Customer"
        )

        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            val created = repository.createOrder(state.isMockMode, request)
            if (state.currentUser != null) {
                val delta = earned - pUsed
                val updatedUser = repository.updatePoints(state.isMockMode, state.currentUser.publicId, delta, "Order ${created.orderNumber}")
                    ?: state.currentUser.copy(points = (state.currentUser.points + delta).coerceAtLeast(0))
                _uiState.update { it.copy(currentUser = updatedUser) }
            }
            _uiState.update {
                it.copy(
                    orders = listOf(created) + it.orders,
                    activeOrder = created,
                    cart = emptyList(),
                    appliedVoucher = null,
                    pointsToUse = 0,
                    customerTab = CustomerTab.ORDERS,
                    isLoading = false
                )
            }
            showToast("Đặt hàng thành công: ${created.orderNumber}")
        }
    }

    fun refreshOrderPaymentStatus(orderId: String) {
        viewModelScope.launch {
            val fresh = repository.getOrderById(_uiState.value.isMockMode, orderId) ?: return@launch
            _uiState.update { state ->
                state.copy(
                    activeOrder = fresh,
                    orders = state.orders.map { if (it.id == fresh.id) fresh else it }
                )
            }
        }
    }

    fun reorder(order: Order) {
        val currentProds = _uiState.value.products
        order.items.forEach { oi ->
            val matched = currentProds.find { it.publicId == oi.productPublicId || it.id == oi.productId }
            if (matched != null && matched.inStock) {
                addToCart(matched, oi.quantity)
            }
        }
        setCustomerTab(CustomerTab.CART)
    }

    fun redeemVoucher(voucher: Voucher) {
        val user = _uiState.value.currentUser
        if (user == null) {
            openAuthScreen(false)
            return
        }
        if (user.points < voucher.pointsCost) {
            showToast("Bạn cần thêm ${voucher.pointsCost - user.points} điểm để đổi voucher này", true)
            return
        }
        viewModelScope.launch {
            val updated = repository.updatePoints(_uiState.value.isMockMode, user.publicId, -voucher.pointsCost, "Redeem ${voucher.code}")
                ?: user.copy(points = user.points - voucher.pointsCost)
            _uiState.update { it.copy(currentUser = updated, appliedVoucher = voucher) }
            showToast("Đã đổi mã ${voucher.code} và áp dụng vào giỏ hàng!")
        }
    }

    // POS Order Submission
    fun submitPosOrder(
        cartItems: List<CartItem>,
        orderType: String,
        paymentMethod: String,
        customerName: String,
        customerPhone: String
    ) {
        if (cartItems.isEmpty()) return
        val state = _uiState.value
        val subtotal = cartItems.sumOf { it.totalPrice }
        val tax = round(subtotal * 0.08)
        val total = subtotal + tax
        val req = CreateOrderRequest(
            orderType = orderType,
            customerName = customerName.ifBlank { "Khách tại quầy POS" },
            customerPhone = customerPhone.ifBlank { null },
            items = cartItems.map {
                CreateOrderItemRequest(it.productPublicId, it.product.name, it.unitPrice, it.quantity, null, it.totalPrice)
            },
            subtotal = subtotal,
            tax = tax,
            deliveryFee = 0.0,
            discount = 0.0,
            totalAmount = total,
            status = "PREPARING",
            paymentMethod = paymentMethod,
            paymentStatus = if (paymentMethod == "QR_TRANSFER") "PENDING" else "PAID",
            cashierName = state.currentUser?.name ?: "Lễ Tân POS"
        )
        viewModelScope.launch {
            val created = repository.createOrder(state.isMockMode, req)
            _uiState.update { it.copy(orders = listOf(created) + it.orders) }
            showToast("Đã tạo đơn POS ${created.orderNumber}")
        }
    }

    // Admin & Accountant Operations
    fun updateOrderStatus(orderId: String, nextStatus: String) {
        viewModelScope.launch {
            val updated = repository.updateOrderStatus(_uiState.value.isMockMode, orderId, nextStatus)
            if (updated != null) {
                _uiState.update { state ->
                    state.copy(orders = state.orders.map { if (it.id == updated.id) updated else it })
                }
                showToast("Đã chuyển trạng thái đơn sang $nextStatus")
            }
        }
    }

    fun reconcileOrderPayment(orderId: String, paymentStatus: String) {
        viewModelScope.launch {
            val updated = repository.reconcileOrderPayment(_uiState.value.isMockMode, orderId, paymentStatus)
            if (updated != null) {
                _uiState.update { state ->
                    state.copy(orders = state.orders.map { if (it.id == updated.id) updated else it })
                }
                showToast("Đã đối soát thanh toán ($paymentStatus)")
            }
        }
    }

    fun toggleProductStock(productId: String) {
        viewModelScope.launch {
            val updated = repository.toggleProductStock(_uiState.value.isMockMode, productId)
            if (updated != null) {
                _uiState.update { state ->
                    state.copy(products = state.products.map { if (it.id == updated.id) updated else it })
                }
                showToast(if (updated.inStock) "Đã mở bán món" else "Đã đánh dấu hết hàng")
            }
        }
    }

    fun updateProduct(product: Product) {
        viewModelScope.launch {
            val updated = repository.updateProduct(_uiState.value.isMockMode, product)
            _uiState.update { state ->
                state.copy(products = state.products.map { if (it.id == updated.id) updated else it })
            }
            showToast("Đã cập nhật món ăn")
        }
    }

    fun loadStaffAccounts() {
        viewModelScope.launch {
            try {
                val list = repository.listStaffAccounts(_uiState.value.isMockMode)
                _uiState.update { it.copy(staffAccounts = list) }
            } catch (_: Exception) {
            }
        }
    }

    suspend fun createStaffAccount(name: String, email: String, password: String, phone: String?, role: String): Result<User> {
        return try {
            val created = repository.createStaffAccount(
                _uiState.value.isMockMode,
                CreateStaffAccountRequest(email = email, name = name, password = password, phone = phone, role = role)
            )
            _uiState.update { it.copy(staffAccounts = listOf(created) + it.staffAccounts) }
            showToast("Đã tạo tài khoản ${created.email} (${created.role.uppercase()})")
            Result.success(created)
        } catch (ex: Exception) {
            Result.failure(ex)
        }
    }

    fun updateStaffRole(publicId: String, newRole: String) {
        viewModelScope.launch {
            try {
                val updated = repository.updateStaffRole(_uiState.value.isMockMode, publicId, newRole)
                _uiState.update { state ->
                    state.copy(staffAccounts = state.staffAccounts.map { if (it.publicId == publicId) updated else it })
                }
                showToast("Đã cập nhật quyền thành ${newRole.uppercase()}")
            } catch (ex: Exception) {
                showToast(ex.message ?: "Lỗi đổi quyền", true)
            }
        }
    }

    fun addExpense(req: CreateExpenseRequest) {
        viewModelScope.launch {
            val created = repository.createExpense(_uiState.value.isMockMode, req)
            _uiState.update { it.copy(expenses = listOf(created) + it.expenses) }
            showToast("Đã thêm khoản chi phí mới")
        }
    }

    fun deleteExpense(id: String) {
        viewModelScope.launch {
            repository.deleteExpense(_uiState.value.isMockMode, id)
            _uiState.update { state -> state.copy(expenses = state.expenses.filterNot { it.id == id }) }
            showToast("Đã xóa khoản chi phí")
        }
    }
}
