package com.chickenfun.mobile.data.remote

import com.chickenfun.mobile.data.model.ApiResponse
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
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path
import retrofit2.http.Query

interface ChickenFunApi {

    // Catalog
    @GET("categories")
    suspend fun getCategories(): ApiResponse<List<Category>>

    @GET("products")
    suspend fun getProducts(): ApiResponse<List<Product>>

    @PUT("products/{id}")
    suspend fun updateProduct(@Path("id") id: String, @Body product: Product): ApiResponse<Product>

    @PATCH("products/{id}/stock")
    suspend fun toggleProductStock(@Path("id") id: String): ApiResponse<Product>

    // Orders & SePay & Accountant Finance
    @GET("orders")
    suspend fun getOrders(): ApiResponse<List<Order>>

    @GET("orders/{id}")
    suspend fun getOrderById(@Path("id") id: String): ApiResponse<Order>

    @POST("orders")
    suspend fun createOrder(@Body request: CreateOrderRequest): ApiResponse<Order>

    @PATCH("orders/{id}/status")
    suspend fun updateOrderStatus(
        @Path("id") id: String,
        @Body body: Map<String, String>
    ): ApiResponse<Order>

    @PATCH("orders/{id}/payment")
    suspend fun updateOrderPayment(
        @Path("id") id: String,
        @Body body: Map<String, String>
    ): ApiResponse<Order>

    @GET("payments/sepay/config")
    suspend fun getSepayConfig(): ApiResponse<SepayConfig>

    @GET("orders/finance/expenses")
    suspend fun getExpenses(): ApiResponse<List<Expense>>

    @POST("orders/finance/expenses")
    suspend fun createExpense(@Body request: CreateExpenseRequest): ApiResponse<Expense>

    @DELETE("orders/finance/expenses/{id}")
    suspend fun deleteExpense(@Path("id") id: String): ApiResponse<Unit>

    // Vouchers
    @GET("vouchers")
    suspend fun getVouchers(): ApiResponse<List<Voucher>>

    // Users & Auth
    @POST("users/auth/google")
    suspend fun loginWithGoogle(@Body request: GoogleAuthRequest): ApiResponse<User>

    @POST("users/auth/login")
    suspend fun loginWithPassword(@Body request: StaffLoginRequest): ApiResponse<User>

    @POST("users/auth/otp/send")
    suspend fun sendOtp(@Body request: SendOtpRequest): ApiResponse<SendOtpResponse>

    @POST("users/auth/otp/verify")
    suspend fun verifyOtp(@Body request: VerifyOtpRequest): ApiResponse<User>

    @GET("users/search")
    suspend fun searchUsers(@Query("q") query: String): ApiResponse<List<User>>

    @POST("users/{publicId}/points")
    suspend fun updatePoints(
        @Path("publicId") publicId: String,
        @Body request: UpdatePointsRequest
    ): ApiResponse<User>

    @PUT("users/{publicId}")
    suspend fun updateProfile(
        @Path("publicId") publicId: String,
        @Body user: User
    ): ApiResponse<User>

    // Admin Staff Provisioning
    @GET("users/admin/staff")
    suspend fun listStaffAccounts(): ApiResponse<List<User>>

    @POST("users/admin/staff")
    suspend fun createStaffAccount(@Body request: CreateStaffAccountRequest): ApiResponse<User>

    @PATCH("users/admin/staff/{publicId}/role")
    suspend fun updateStaffRole(
        @Path("publicId") publicId: String,
        @Body request: UpdateStaffRoleRequest
    ): ApiResponse<User>

    // Addresses
    @GET("addresses/user/{userPublicId}")
    suspend fun getAddresses(@Path("userPublicId") userPublicId: String): ApiResponse<List<DeliveryAddress>>
}
