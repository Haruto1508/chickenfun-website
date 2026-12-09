package com.chickenfun.mobile.data.repository

import com.chickenfun.mobile.data.mock.MockRepository
import com.chickenfun.mobile.data.model.Category
import com.chickenfun.mobile.data.model.CreateExpenseRequest
import com.chickenfun.mobile.data.model.CreateOrderRequest
import com.chickenfun.mobile.data.model.CreateStaffAccountRequest
import com.chickenfun.mobile.data.model.DeliveryAddress
import com.chickenfun.mobile.data.model.Expense
import com.chickenfun.mobile.data.model.GoogleAuthRequest
import com.chickenfun.mobile.data.model.Order
import com.chickenfun.mobile.data.model.Product
import com.chickenfun.mobile.data.model.SendOtpRequest
import com.chickenfun.mobile.data.model.SendOtpResponse
import com.chickenfun.mobile.data.model.SepayConfig
import com.chickenfun.mobile.data.model.StaffLoginRequest
import com.chickenfun.mobile.data.model.UpdatePointsRequest
import com.chickenfun.mobile.data.model.UpdateStaffRoleRequest
import com.chickenfun.mobile.data.model.User
import com.chickenfun.mobile.data.model.VerifyOtpRequest
import com.chickenfun.mobile.data.model.Voucher
import com.chickenfun.mobile.data.remote.ChickenFunApi
import com.chickenfun.mobile.data.remote.NetworkClient
import com.google.gson.Gson
import retrofit2.HttpException

class ChickenFunRepository(
    initialBaseUrl: String = NetworkClient.DEFAULT_EMULATOR_API_URL
) {
    private var api: ChickenFunApi = NetworkClient.createApi(initialBaseUrl)
    private val gson = Gson()

    fun updateBaseUrl(newUrl: String) {
        api = NetworkClient.createApi(newUrl)
    }

    private fun extractHttpError(ex: HttpException): IllegalStateException {
        val raw = ex.response()?.errorBody()?.string()
        if (!raw.isNullOrBlank()) {
            try {
                val map = gson.fromJson(raw, Map::class.java)
                val msg = map?.get("message")?.toString()
                if (!msg.isNullOrBlank()) return IllegalStateException(msg)
            } catch (_: Exception) {
            }
        }
        return IllegalStateException("HTTP ${ex.code()}: ${ex.message()}")
    }

    suspend fun getCategories(useMock: Boolean): List<Category> {
        if (useMock) return MockRepository.categories
        return try {
            api.getCategories().data ?: MockRepository.categories
        } catch (_: Exception) {
            MockRepository.categories
        }
    }

    suspend fun getProducts(useMock: Boolean): List<Product> {
        if (useMock) return MockRepository.products.toList()
        return try {
            api.getProducts().data ?: MockRepository.products.toList()
        } catch (_: Exception) {
            MockRepository.products.toList()
        }
    }

    suspend fun toggleProductStock(useMock: Boolean, productId: String): Product? {
        if (useMock) {
            val idx = MockRepository.products.indexOfFirst { it.id == productId }
            if (idx >= 0) {
                val updated = MockRepository.products[idx].copy(inStock = !MockRepository.products[idx].inStock)
                MockRepository.products[idx] = updated
                return updated
            }
            return null
        }
        return try {
            api.toggleProductStock(productId).data
        } catch (_: Exception) {
            toggleProductStock(true, productId)
        }
    }

    suspend fun updateProduct(useMock: Boolean, product: Product): Product {
        if (useMock) {
            val idx = MockRepository.products.indexOfFirst { it.id == product.id }
            if (idx >= 0) MockRepository.products[idx] = product
            return product
        }
        return try {
            api.updateProduct(product.id, product).data ?: product
        } catch (_: Exception) {
            updateProduct(true, product)
        }
    }

    suspend fun getVouchers(useMock: Boolean): List<Voucher> {
        if (useMock) return MockRepository.vouchers.toList()
        return try {
            api.getVouchers().data ?: MockRepository.vouchers.toList()
        } catch (_: Exception) {
            MockRepository.vouchers.toList()
        }
    }

    suspend fun getOrders(useMock: Boolean): List<Order> {
        if (useMock) return MockRepository.orders.toList()
        return try {
            api.getOrders().data ?: MockRepository.orders.toList()
        } catch (_: Exception) {
            MockRepository.orders.toList()
        }
    }

    suspend fun getOrderById(useMock: Boolean, orderId: String): Order? {
        if (useMock) return MockRepository.orders.find { it.id == orderId || it.publicId == orderId }
        return try {
            api.getOrderById(orderId).data
        } catch (_: Exception) {
            MockRepository.orders.find { it.id == orderId || it.publicId == orderId }
        }
    }

    suspend fun createOrder(useMock: Boolean, request: CreateOrderRequest): Order {
        if (useMock) return MockRepository.createOrder(request)
        return try {
            api.createOrder(request).data ?: MockRepository.createOrder(request)
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        } catch (_: Exception) {
            MockRepository.createOrder(request)
        }
    }

    suspend fun updateOrderStatus(useMock: Boolean, orderId: String, status: String): Order? {
        if (useMock) {
            val idx = MockRepository.orders.indexOfFirst { it.id == orderId || it.publicId == orderId }
            if (idx >= 0) {
                val updated = MockRepository.orders[idx].copy(status = status)
                MockRepository.orders[idx] = updated
                return updated
            }
            return null
        }
        return try {
            api.updateOrderStatus(orderId, mapOf("status" to status)).data
        } catch (_: Exception) {
            updateOrderStatus(true, orderId, status)
        }
    }

    suspend fun reconcileOrderPayment(useMock: Boolean, orderId: String, paymentStatus: String): Order? {
        if (useMock) {
            val idx = MockRepository.orders.indexOfFirst { it.id == orderId || it.publicId == orderId }
            if (idx >= 0) {
                val updated = MockRepository.orders[idx].copy(paymentStatus = paymentStatus)
                MockRepository.orders[idx] = updated
                return updated
            }
            return null
        }
        return try {
            api.updateOrderPayment(orderId, mapOf("paymentStatus" to paymentStatus)).data
        } catch (_: Exception) {
            reconcileOrderPayment(true, orderId, paymentStatus)
        }
    }

    suspend fun getSepayConfig(useMock: Boolean): SepayConfig {
        if (useMock) return MockRepository.sepayConfig
        return try {
            api.getSepayConfig().data ?: MockRepository.sepayConfig
        } catch (_: Exception) {
            MockRepository.sepayConfig
        }
    }

    suspend fun getExpenses(useMock: Boolean): List<Expense> {
        if (useMock) return MockRepository.expenses.toList()
        return try {
            api.getExpenses().data ?: MockRepository.expenses.toList()
        } catch (_: Exception) {
            MockRepository.expenses.toList()
        }
    }

    suspend fun createExpense(useMock: Boolean, req: CreateExpenseRequest): Expense {
        if (useMock) return MockRepository.createExpense(req)
        return try {
            api.createExpense(req).data ?: MockRepository.createExpense(req)
        } catch (_: Exception) {
            MockRepository.createExpense(req)
        }
    }

    suspend fun deleteExpense(useMock: Boolean, id: String) {
        if (useMock) {
            MockRepository.expenses.removeAll { it.id == id }
            return
        }
        try {
            api.deleteExpense(id)
        } catch (_: Exception) {
            MockRepository.expenses.removeAll { it.id == id }
        }
    }

    suspend fun loginStaff(useMock: Boolean, email: String, password: String, requiredRole: String): User {
        if (useMock) return MockRepository.loginStaff(email, password, requiredRole)
        return try {
            val res = api.loginWithPassword(StaffLoginRequest(email, password, requiredRole)).data
                ?: throw IllegalStateException("Phản hồi đăng nhập trống")
            res.copy(role = res.role.lowercase())
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        }
    }

    suspend fun loginWithGoogle(useMock: Boolean, request: GoogleAuthRequest): User {
        if (useMock) return MockRepository.loginWithGoogle(request)
        return try {
            val res = api.loginWithGoogle(request).data
                ?: throw IllegalStateException("Phản hồi Google Auth trống")
            res.copy(role = res.role.lowercase())
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        }
    }

    suspend fun sendOtp(useMock: Boolean, phone: String, name: String?, type: String?): SendOtpResponse {
        if (useMock) return MockRepository.sendOtp(phone, type)
        return try {
            api.sendOtp(SendOtpRequest(phone, name, type)).data ?: MockRepository.sendOtp(phone, type)
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        }
    }

    suspend fun verifyOtp(useMock: Boolean, phone: String, otp: String, name: String?, type: String?): User {
        if (useMock) return MockRepository.verifyOtp(phone, otp, name, type)
        return try {
            val res = api.verifyOtp(VerifyOtpRequest(phone, otp, name, type)).data
                ?: throw IllegalStateException("Xác thực OTP thất bại")
            res.copy(role = res.role.lowercase())
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        }
    }

    suspend fun listStaffAccounts(useMock: Boolean): List<User> {
        if (useMock) return MockRepository.listStaffAccounts()
        return try {
            api.listStaffAccounts().data?.map { it.copy(role = it.role.lowercase()) }
                ?: MockRepository.listStaffAccounts()
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        } catch (_: Exception) {
            MockRepository.listStaffAccounts()
        }
    }

    suspend fun createStaffAccount(useMock: Boolean, req: CreateStaffAccountRequest): User {
        if (useMock) return MockRepository.createStaffAccount(req)
        return try {
            val created = api.createStaffAccount(req).data
                ?: throw IllegalStateException("Không thể tạo tài khoản")
            created.copy(role = created.role.lowercase())
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        }
    }

    suspend fun updateStaffRole(useMock: Boolean, publicId: String, role: String): User {
        if (useMock) return MockRepository.updateStaffRole(publicId, role)
        return try {
            val updated = api.updateStaffRole(publicId, UpdateStaffRoleRequest(role)).data
                ?: throw IllegalStateException("Không thể cập nhật quyền")
            updated.copy(role = updated.role.lowercase())
        } catch (ex: HttpException) {
            throw extractHttpError(ex)
        }
    }

    suspend fun searchUsers(useMock: Boolean, query: String): List<User> {
        if (useMock) {
            val q = query.trim().lowercase()
            return if (q.isBlank()) MockRepository.customerUsers.toList()
            else MockRepository.customerUsers.filter {
                it.name.lowercase().contains(q) || (it.phone ?: "").contains(q) || it.publicId.lowercase().contains(q)
            }
        }
        return try {
            api.searchUsers(query).data ?: MockRepository.customerUsers.toList()
        } catch (_: Exception) {
            searchUsers(true, query)
        }
    }

    suspend fun updatePoints(useMock: Boolean, publicId: String, delta: Int, reason: String?): User? {
        if (useMock) {
            val idx = MockRepository.customerUsers.indexOfFirst { it.publicId == publicId }
            if (idx >= 0) {
                val u = MockRepository.customerUsers[idx]
                val next = (u.points + delta).coerceAtLeast(0)
                val updated = u.copy(points = next)
                MockRepository.customerUsers[idx] = updated
                return updated
            }
            return null
        }
        return try {
            api.updatePoints(publicId, UpdatePointsRequest(delta, reason)).data
        } catch (_: Exception) {
            updatePoints(true, publicId, delta, reason)
        }
    }

    suspend fun getAddresses(useMock: Boolean, userPublicId: String?): List<DeliveryAddress> {
        if (userPublicId.isNullOrBlank()) return MockRepository.addresses.filter { it.userPublicId == "usr_an_nguyen_98" }
        if (useMock) return MockRepository.addresses.filter { it.userPublicId == userPublicId }
        return try {
            api.getAddresses(userPublicId).data ?: MockRepository.addresses.filter { it.userPublicId == userPublicId }
        } catch (_: Exception) {
            MockRepository.addresses.filter { it.userPublicId == userPublicId }
        }
    }
}
