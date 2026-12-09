package com.chickenfun.mobile.data.mock

import com.chickenfun.mobile.data.model.Category
import com.chickenfun.mobile.data.model.CreateExpenseRequest
import com.chickenfun.mobile.data.model.CreateOrderRequest
import com.chickenfun.mobile.data.model.CreateStaffAccountRequest
import com.chickenfun.mobile.data.model.DeliveryAddress
import com.chickenfun.mobile.data.model.Expense
import com.chickenfun.mobile.data.model.GoogleAuthRequest
import com.chickenfun.mobile.data.model.MultiLangText
import com.chickenfun.mobile.data.model.Order
import com.chickenfun.mobile.data.model.OrderItem
import com.chickenfun.mobile.data.model.Product
import com.chickenfun.mobile.data.model.SendOtpResponse
import com.chickenfun.mobile.data.model.SepayConfig
import com.chickenfun.mobile.data.model.User
import com.chickenfun.mobile.data.model.Voucher
import com.chickenfun.mobile.util.FormatUtils
import java.time.Instant
import java.util.UUID

data class MockStaffCred(
    val user: User,
    val password: String
)

object MockRepository {
    val sepayConfig = SepayConfig(
        bankCode = "MBBank",
        accountNumber = "VQRQALYXL6596",
        accountName = "NGUYEN HOANG THAI VINH",
        enabled = true,
        qrBaseUrl = "https://qr.sepay.vn/img"
    )

    val categories: List<Category> = listOf(
        Category("cat_combo", "cat_combo_pub", "COMBO", MultiLangText("Combo Tiết Kiệm", "Value Combos", "세트 메뉴"), "Utensils", 1),
        Category("cat_chicken", "cat_chicken_pub", "CHICKEN", MultiLangText("Gà Rán Giòn Vui Vẻ", "Crispy Chickenjoy", "크리스피 치킨"), "Flame", 2),
        Category("cat_burger_pasta", "cat_burger_pasta_pub", "BURGER_PASTA", MultiLangText("Burger & Mì Ý Sốt Bò", "Burgers & Spaghetti", "버거 & 스파게티"), "Sandwich", 3),
        Category("cat_rice", "cat_rice_pub", "RICE", MultiLangText("Cơm Gà Giòn Đậm Vị", "Chicken Rice Meals", "치킨 라이스"), "Soup", 4),
        Category("cat_sides_dessert", "cat_sides_dessert_pub", "SIDES_DESSERT", MultiLangText("Tráng Miệng & Đồ Uống", "Sides & Drinks", "디저트 & 음료"), "CupSoda", 5)
    )

    val products: MutableList<Product> = mutableListOf(
        Product(
            "prod_combo_1", "prd_combo_1_pub", "cat_combo", "CB01",
            MultiLangText("Combo Gà Giòn Vui Vẻ 1", "Chickenjoy Solo Combo", "치킨조이 1인 콤보"),
            MultiLangText("1 Miếng gà rán giòn tan + 1 Khoai tây chiên vừa + 1 Coca-Cola", "1 Pc Crispy Chicken + Medium Fries + Coke", "크리스피 치킨 1조각 + 감자튀김 중 + 콜라"),
            65000.0, "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = true, inStock = true, calories = 620
        ),
        Product(
            "prod_combo_2", "prd_combo_2_pub", "cat_combo", "CB02",
            MultiLangText("Combo Gà Rán & Mì Ý Sốt Bò Bằm", "Chickenjoy & Spaghetti Combo", "치킨 & 스파게티 콤보"),
            MultiLangText("1 Miếng gà rán giòn rụm + Mì Ý sốt bò bằm + 1 Nước ngọt", "1 Pc Crispy Chicken + Beef Spaghetti + Soft Drink", "치킨 1조각 + 스파게티 + 음료"),
            89000.0, "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = true, inStock = true, calories = 850
        ),
        Product(
            "prod_combo_family", "prd_combo_family_pub", "cat_combo", "CB03",
            MultiLangText("Combo Gia Đình Vui Vẻ (4-5 người)", "Family Joy Bucket Combo", "패밀리 조이 버킷 콤보"),
            MultiLangText("6 Miếng gà rán + 2 Mì Ý + 2 Khoai lớn + 4 Nước ngọt", "6 Pcs Chicken Bucket + 2 Spaghetti + 2 Large Fries + 4 Drinks", "치킨 6조각 버킷 + 스파게티 2개 + 음료 4잔"),
            289000.0, "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = true, inStock = true, calories = 2100
        ),
        Product(
            "prod_chk_1pc", "prd_chk_1pc_pub", "cat_chicken", "CK01",
            MultiLangText("1 Miếng Gà Rán Giòn Cay / Không Cay", "1 Pc Crispy Chicken", "크리스피 치킨 1조각"),
            MultiLangText("Gà tươi ướp 12 loại gia vị, chiên giòn 175°C chấm sốt đặc trưng", "Hand-breaded fresh chicken cooked to golden crispy perfection", "12가지 허브 시즈닝 크리스피 치킨"),
            36000.0, "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80",
            isSpicy = true, isCombo = false, inStock = true, calories = 340
        ),
        Product(
            "prod_chk_2pc", "prd_chk_2pc_pub", "cat_chicken", "CK02",
            MultiLangText("2 Miếng Gà Rán Giòn Kèm Sốt Gravy", "2 Pcs Chicken with Gravy", "치킨 2조각 & 그레이비"),
            MultiLangText("2 Miếng gà nóng hổi ăn cùng sốt nước thịt Gravy béo ngậy", "2 Pcs hot crispy chicken served with rich signature gravy", "바삭한 치킨 2조각과 그레이비 소스"),
            70000.0, "https://images.unsplash.com/photo-1527477321055-43615b62e739?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = false, inStock = true, calories = 680
        ),
        Product(
            "prod_chk_bucket", "prd_chk_bucket_pub", "cat_chicken", "CK03",
            MultiLangText("Xô Gà 6 Miếng Giòn Tan Hoan Ca", "6 Pcs Chickenjoy Bucket", "치킨 6조각 버킷"),
            MultiLangText("Xô 6 miếng gà rán da giòn rụm, thịt mềm mọng nước", "Bucket of 6 pcs crispy golden chicken for sharing", "6조각 크리스피 치킨 버킷"),
            199000.0, "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = false, inStock = true, calories = 1950
        ),
        Product(
            "prod_chk_tenders", "prd_chk_tenders_pub", "cat_chicken", "CK04",
            MultiLangText("Gà Không Xương Tẩm Bột Cay (4 miếng)", "Spicy Chicken Tenders (4 pcs)", "매콤 순살 치킨 텐더"),
            MultiLangText("Thịt ức gà mềm ngọt phủ bột chiên xù cay tê vị ớt đỏ", "Crispy boneless chicken strips with savory spicy kick", "부드러운 순살 매콤 텐더"),
            45000.0, "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80",
            isSpicy = true, isCombo = false, inStock = true, calories = 380
        ),
        Product(
            "prod_pasta_beef", "prd_pasta_beef_pub", "cat_burger_pasta", "BP01",
            MultiLangText("Mì Ý Sốt Bò Bằm Thơm Lừng", "Classic Jolly Spaghetti", "시그니처 볼로네제 스파게티"),
            MultiLangText("Sốt bò bằm vị ngọt đậm đà, phủ phô mai bào và xúc xích đỏ", "Sweet-style bolognese sauce topped with hotdogs and cheddar cheese", "볼로네제 소스와 체다 치즈 스파게티"),
            42000.0, "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = false, inStock = true, calories = 490
        ),
        Product(
            "prod_burger_crispy", "prd_burger_crispy_pub", "cat_burger_pasta", "BP02",
            MultiLangText("Burger Gà Giòn Phô Mai Tan Chảy", "Crispy Chicken Cheese Burger", "크리스피 치즈 치킨 버거"),
            MultiLangText("Ức gà giòn rụm kèm phô mai Cheddar, xà lách tươi và sốt mayo", "Crispy chicken fillet with melted cheddar, lettuce, and mayo", "바삭한 치킨 패티와 치즈 버거"),
            49000.0, "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = false, inStock = true, calories = 520
        ),
        Product(
            "prod_rice_chicken", "prd_rice_chicken_pub", "cat_rice", "RC01",
            MultiLangText("Cơm Gà Giòn Sốt Teriyaki Đậm Vị", "Crispy Chicken Teriyaki Rice", "데리야끼 치킨 라이스"),
            MultiLangText("Cơm dẻo thơm ăn kèm đùi gà chiên giòn rưới sốt Teriyaki", "Steamed fragrant rice topped with crispy chicken & teriyaki glaze", "바삭한 치킨과 데리야끼 라이스"),
            52000.0, "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = false, inStock = true, calories = 610
        ),
        Product(
            "prod_pie_peach", "prd_pie_peach_pub", "cat_sides_dessert", "SD01",
            MultiLangText("Bánh Pie Đào & Xoài Nóng Giòn", "Peach Mango Pie", "피치 망고 파이"),
            MultiLangText("Vỏ bánh ngàn lớp giòn rụm nhân đào xoài ngọt thanh", "Golden flaky crust filled with warm sweet peach and mango", "달콤한 복숭아와 망고 필링 파이"),
            25000.0, "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = false, inStock = true, calories = 260
        ),
        Product(
            "prod_drink_peach", "prd_drink_peach_pub", "cat_sides_dessert", "SD02",
            MultiLangText("Trà Đào Cam Sả Thanh Mát", "Lemongrass Peach Iced Tea", "레몬그라스 복숭아 아이스티"),
            MultiLangText("Trà đào thơm lừng kết hợp cam vàng và sả tươi giải nhiệt", "Refreshing peach iced tea infused with citrus and lemongrass", "상큼한 복숭아 & 레몬그라스 아이스티"),
            29000.0, "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80",
            isSpicy = false, isCombo = false, inStock = true, calories = 120
        )
    )

    val vouchers: MutableList<Voucher> = mutableListOf(
        Voucher(
            1, "vch_welcome_20", "WELCOME20",
            MultiLangText("Giảm 20% Cho Khách Hàng Mới", "20% Off New Customers", "신규 고객 20% 할인"),
            MultiLangText("Giảm 20% tối đa 40.000đ cho đơn từ 120.000đ", "20% off up to 40,000 VND for orders >= 120,000 VND", "120,000 VND 이상 최대 40,000 VND 할인"),
            "PERCENT", 20.0, 120000.0, 40000.0, 0, true
        ),
        Voucher(
            2, "vch_chicken_50k", "CHICKEN50K",
            MultiLangText("Giảm Trực Tiếp 50.000đ Đơn Gà", "50,000 VND Off Chicken", "치킨 50,000 VND 할인"),
            MultiLangText("Giảm 50.000đ cho đơn từ 180.000đ (Đổi 5.000 điểm)", "Flat 50,000 VND off orders >= 180,000 VND (5,000 pts)", "180,000 VND 이상 50,000 VND 할인"),
            "FIXED", 50000.0, 180000.0, null, 5000, true
        ),
        Voucher(
            3, "vch_freeship_15k", "FREESHIP",
            MultiLangText("Miễn Phí Giao Hàng Siêu Tốc", "Free Express Delivery", "무료 특급 배달"),
            MultiLangText("Giảm 15.000đ phí ship cho đơn từ 80.000đ (1.500 điểm)", "15,000 VND delivery off orders >= 80,000 VND (1,500 pts)", "80,000 VND 이상 배달비 할인"),
            "FIXED", 15000.0, 80000.0, null, 1500, true
        ),
        Voucher(
            4, "vch_family_joy", "FAMILYJOY",
            MultiLangText("Giảm 15% Tiệc Combo Gia Đình", "15% Off Family Bucket", "패밀리 버킷 15% 할인"),
            MultiLangText("Giảm 15% tối đa 60.000đ cho đơn từ 250.000đ", "15% off up to 60,000 VND for orders >= 250,000 VND", "250,000 VND 이상 15% 할인"),
            "PERCENT", 15.0, 250000.0, 60000.0, 6000, true
        )
    )

    val customerUsers: MutableList<User> = mutableListOf(
        User(
            1, "usr_an_nguyen_98", "google_10928374829", "nguyen.van.an@gmail.com",
            "Nguyễn Văn An", "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
            15000, "0912345678", "Landmark 81, 720A Điện Biên Phủ, Bình Thạnh, TP.HCM", "customer", "2026-01-15T08:30:00Z"
        ),
        User(
            2, "usr_lan_tran_45", "google_83920183746", "jollibee.fan@gmail.com",
            "Trần Hoàng Lan", "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
            28000, "0903999888", "123 Nguyễn Huệ, Quận 1, TP.HCM", "customer", "2026-02-10T14:20:00Z"
        )
    )

    val staffCredentials: MutableList<MockStaffCred> = mutableListOf(
        MockStaffCred(
            User(
                9001, "usr_admin_master", "staff_admin_001", "admin@chickenfun.vn",
                "Quản Trị Viên ChickenFun", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
                100000, "0909000001", "Trụ sở chính ChickenFun, Q.1, TP.HCM", "admin", "2026-01-01T00:00:00Z"
            ),
            "Admin@123"
        ),
        MockStaffCred(
            User(
                9002, "usr_seller_pos_01", "staff_seller_002", "seller@chickenfun.vn",
                "Nguyễn Mai Linh (Lễ Tân POS)", "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
                0, "0909000002", "Chi nhánh Landmark 81, Bình Thạnh", "seller", "2026-01-01T00:00:00Z"
            ),
            "Seller@123"
        ),
        MockStaffCred(
            User(
                9003, "usr_accountant_01", "staff_acc_003", "accountant@chickenfun.vn",
                "Trần Minh Quang (Kế Toán Trưởng)", "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
                0, "0909000003", "Phòng Tài Chính ChickenFun, Q.1", "accountant", "2026-01-01T00:00:00Z"
            ),
            "Accountant@123"
        )
    )

    val addresses: MutableList<DeliveryAddress> = mutableListOf(
        DeliveryAddress(
            1, "addr_an_home_01", 1, "usr_an_nguyen_98", "Nguyễn Văn An", "0912345678",
            "Tòa nhà Landmark 81, 720A Điện Biên Phủ", "Phường 22", "Bình Thạnh", "TP. Hồ Chí Minh",
            "HOME", true, "Giao lên sảnh lễ tân tầng 1", "2026-01-15T08:30:00Z"
        ),
        DeliveryAddress(
            2, "addr_an_office_02", 1, "usr_an_nguyen_98", "Nguyễn Văn An (Công ty)", "0912345678",
            "Tầng 12, Bitexco Tower, 2 Hải Triều", "Bến Nghé", "Quận 1", "TP. Hồ Chí Minh",
            "OFFICE", false, "Giao giờ hành chính", "2026-02-10T14:20:00Z"
        ),
        DeliveryAddress(
            3, "addr_lan_home_01", 2, "usr_lan_tran_45", "Trần Hoàng Lan", "0903999888",
            "Chung cư Vinhomes Central Park", "Phường 22", "Bình Thạnh", "TP. Hồ Chí Minh",
            "HOME", true, null, "2026-02-20T10:00:00Z"
        )
    )

    val orders: MutableList<Order> = mutableListOf(
        Order(
            id = "ord_1001", publicId = "ord_pub_20261208_001", orderNumber = "CF-20261208-001",
            orderType = "DELIVERY", userId = 1, userPublicId = "usr_an_nguyen_98",
            customerName = "Nguyễn Văn An", customerPhone = "0912345678",
            deliveryAddress = "Landmark 81, 720A Điện Biên Phủ, Bình Thạnh, TP.HCM",
            items = listOf(
                OrderItem("item_1", "prod_combo_family", "prd_combo_family_pub", MultiLangText("Combo Gia Đình Vui Vẻ", "Family Joy Bucket", "패밀리 버킷"), 289000.0, 1, "3 Cay + 3 Không Cay", 289000.0),
                OrderItem("item_2", "prod_pie_peach", "prd_pie_peach_pub", MultiLangText("Bánh Pie Đào & Xoài", "Peach Mango Pie", "피치 망고 파이"), 25000.0, 2, null, 50000.0)
            ),
            subtotal = 339000.0, tax = 27120.0, deliveryFee = 15000.0, discount = 40000.0,
            voucherCode = "WELCOME20", voucherDiscount = 40000.0, pointsUsed = 0, pointsDiscount = 0.0, pointsEarned = 16950,
            totalAmount = 341120.0, status = "DELIVERING", paymentMethod = "QR_TRANSFER", paymentStatus = "PAID",
            paymentCode = "CF20261208001", sepayTransactionId = 8842101L, paidAt = "2026-12-08T10:15:00Z",
            cashierName = "Hệ thống Online", createdAt = "2026-12-08T10:10:00Z", updatedAt = "2026-12-08T10:20:00Z"
        ),
        Order(
            id = "ord_1002", publicId = "ord_pub_20261208_002", orderNumber = "POS-20261208-002",
            orderType = "DINE_IN", customerName = "Bàn số 04 (Khách lẻ)",
            items = listOf(
                OrderItem("item_3", "prod_combo_2", "prd_combo_2_pub", MultiLangText("Combo Gà Rán & Mì Ý", "Chicken & Spaghetti Combo", "치킨 & 스파게티"), 89000.0, 2, "1 Cay, 1 Không cay", 178000.0)
            ),
            subtotal = 178000.0, tax = 14240.0, deliveryFee = 0.0, discount = 0.0,
            pointsEarned = 8900, totalAmount = 192240.0, status = "COMPLETED",
            paymentMethod = "CASH", paymentStatus = "PAID", cashierName = "Nguyễn Mai Linh (POS)",
            createdAt = "2026-12-08T11:30:00Z", updatedAt = "2026-12-08T11:45:00Z"
        ),
        Order(
            id = "ord_1003", publicId = "ord_pub_20261209_003", orderNumber = "CF-20261209-003",
            orderType = "TAKEAWAY", userId = 2, userPublicId = "usr_lan_tran_45",
            customerName = "Trần Hoàng Lan", customerPhone = "0903999888",
            items = listOf(
                OrderItem("item_4", "prod_chk_bucket", "prd_chk_bucket_pub", MultiLangText("Xô Gà 6 Miếng", "6 Pcs Bucket", "6조각 버킷"), 199000.0, 1, null, 199000.0)
            ),
            subtotal = 199000.0, tax = 15920.0, deliveryFee = 0.0, discount = 0.0,
            pointsEarned = 9950, totalAmount = 214920.0, status = "PREPARING",
            paymentMethod = "QR_TRANSFER", paymentStatus = "PENDING", paymentCode = "CF20261209003",
            cashierName = "Hệ thống Online", createdAt = "2026-12-09T09:15:00Z", updatedAt = "2026-12-09T09:15:00Z"
        )
    )

    val expenses: MutableList<Expense> = mutableListOf(
        Expense("exp_mock_001", "Nhập thịt gà tươi CP (35kg) & bột chiên", "INGREDIENTS", "PURCHASE", 2450000.0, "CP Foods Việt Nam", "BANK_TRANSFER", "HD-CP-261201", "2026-12-08", "Đơn nhập định kỳ", "Kế toán trưởng"),
        Expense("exp_mock_002", "Nhập dầu ăn công nghiệp & tương ớt gói", "INGREDIENTS", "PURCHASE", 980000.0, "Tường An Distributor", "QR_TRANSFER", "HD-TA-261204", "2026-12-08", "Bếp chiên chính", "Kế toán trưởng"),
        Expense("exp_mock_003", "Hộp giấy đựng gà rán & túi kraft", "PACKAGING", "PURCHASE", 620000.0, "Bao Bì Xanh Sài Gòn", "CASH", "HD-BB-261205", "2026-12-09", "2.000 hộp mang về", "Thu ngân Q1"),
        Expense("exp_mock_004", "Tiền điện & gas hệ thống bếp chiên", "UTILITIES", "OPERATING", 1350000.0, "EVN HCMC & PetroGas", "BANK_TRANSFER", "EVN-122026", "2026-12-09", "Thanh toán định kỳ", "Kế toán trưởng")
    )

    private val pendingOtps = mutableMapOf<String, String>()

    fun sendOtp(phone: String, type: String?): SendOtpResponse {
        val clean = FormatUtils.normalizeVietnamesePhone(phone)
        if (!FormatUtils.isValidVietnamesePhone(clean)) {
            throw IllegalArgumentException("Số điện thoại không hợp lệ (cần 10 chữ số bắt đầu 03, 05, 07, 08, 09)")
        }
        val isStaffPhone = staffCredentials.any { FormatUtils.normalizeVietnamesePhone(it.user.phone.orEmpty()) == clean }
        if (isStaffPhone) {
            throw IllegalStateException("Tài khoản nội bộ phải đăng nhập bằng email và mật khẩu tại phân hệ tương ứng")
        }
        val existing = customerUsers.find { FormatUtils.normalizeVietnamesePhone(it.phone.orEmpty()) == clean }
        if (type.equals("REGISTER", true) && existing != null) {
            throw IllegalStateException("Số điện thoại $clean đã được đăng ký. Vui lòng chuyển sang Đăng nhập.")
        }
        if (type.equals("LOGIN", true) && existing == null) {
            throw IllegalStateException("Số điện thoại $clean chưa được đăng ký. Vui lòng chuyển sang Đăng ký mới.")
        }
        val code = (100000..999999).random().toString()
        pendingOtps[clean] = code
        return SendOtpResponse(
            success = true,
            cooldownSeconds = 60,
            expiresInSeconds = 300,
            debugOtp = code,
            message = "Đã gửi mã OTP tới $clean"
        )
    }

    fun verifyOtp(phone: String, otp: String, name: String?, type: String?): User {
        val clean = FormatUtils.normalizeVietnamesePhone(phone)
        val expected = pendingOtps[clean]
        if (expected == null || expected != otp.trim()) {
            throw IllegalArgumentException("Mã OTP không chính xác hoặc đã hết hạn")
        }
        pendingOtps.remove(clean)
        val existing = customerUsers.find { FormatUtils.normalizeVietnamesePhone(it.phone.orEmpty()) == clean }
        if (type.equals("REGISTER", true) && existing != null) {
            throw IllegalStateException("Số điện thoại $clean đã tồn tại")
        }
        if (type.equals("LOGIN", true) && existing == null) {
            throw IllegalStateException("Số điện thoại $clean chưa được đăng ký")
        }
        if (existing != null) {
            if (!name.isNullOrBlank()) {
                val updated = existing.copy(name = name.trim())
                customerUsers[customerUsers.indexOf(existing)] = updated
                return updated
            }
            return existing
        }
        val suffix = UUID.randomUUID().toString().take(4)
        val newUser = User(
            id = (customerUsers.size + 1).toLong(),
            publicId = "usr_p${clean.takeLast(4)}_$suffix",
            googleId = "phone_${System.currentTimeMillis()}",
            email = "$clean@phone.chickenfun.vn",
            name = name?.trim()?.ifBlank { null } ?: "Khách hàng ${clean.take(3)}***${clean.takeLast(3)}",
            avatarUrl = "https://api.dicebear.com/7.x/bottts/svg?seed=$clean",
            points = 5000,
            phone = clean,
            role = "customer",
            createdAt = Instant.now().toString()
        )
        customerUsers.add(newUser)
        return newUser
    }

    fun loginWithGoogle(request: GoogleAuthRequest): User {
        val cleanEmail = (request.email ?: "").trim().lowercase()
        if (cleanEmail.isBlank()) throw IllegalArgumentException("Email Google không được để trống")
        if (staffCredentials.any { it.user.email.equals(cleanEmail, ignoreCase = true) }) {
            throw IllegalStateException("Tài khoản nội bộ phải đăng nhập bằng email và mật khẩu tại phân hệ tương ứng")
        }
        val mode = (request.mode ?: "GENERAL").uppercase()
        val existing = customerUsers.find { it.email.equals(cleanEmail, ignoreCase = true) }
        if (mode == "REGISTER" && existing != null) {
            throw IllegalStateException("Email Google này đã được đăng ký trước đó. Vui lòng chuyển sang tab Đăng nhập.")
        }
        if (mode == "LOGIN" && existing == null && request.idToken.isNullOrBlank()) {
            throw IllegalStateException("Email Google này chưa được đăng ký. Vui lòng chuyển sang tab Đăng ký mới.")
        }
        if (existing != null) {
            val updated = existing.copy(
                name = request.name?.trim()?.ifBlank { null } ?: existing.name,
                avatarUrl = request.avatarUrl?.trim()?.ifBlank { null } ?: existing.avatarUrl,
                googleId = request.googleId ?: existing.googleId
            )
            customerUsers[customerUsers.indexOf(existing)] = updated
            return updated
        }
        val prefix = cleanEmail.substringBefore("@").replace(Regex("[^a-zA-Z0-9]"), "").ifBlank { "google" }
        val newUser = User(
            id = (customerUsers.size + 1).toLong(),
            publicId = "usr_${prefix}_${UUID.randomUUID().toString().take(4)}",
            googleId = request.googleId ?: "google_${UUID.randomUUID().toString().take(8)}",
            email = cleanEmail,
            name = request.name?.trim()?.ifBlank { null } ?: prefix,
            avatarUrl = request.avatarUrl ?: "https://api.dicebear.com/7.x/bottts/svg?seed=$prefix",
            points = 5000,
            role = "customer",
            createdAt = Instant.now().toString()
        )
        customerUsers.add(newUser)
        return newUser
    }

    fun loginStaff(email: String, password: String, requiredRole: String): User {
        val clean = email.trim().lowercase()
        val matched = staffCredentials.find { it.user.email.equals(clean, ignoreCase = true) }
            ?: throw IllegalArgumentException("Email hoặc mật khẩu không chính xác")
        if (matched.password != password) {
            throw IllegalArgumentException("Email hoặc mật khẩu không chính xác")
        }
        if (!matched.user.role.equals(requiredRole, ignoreCase = true)) {
            throw IllegalStateException("Tài khoản thuộc phân hệ ${matched.user.role.uppercase()}, không có quyền truy cập ${requiredRole.uppercase()}")
        }
        return matched.user
    }

    fun listStaffAccounts(): List<User> = staffCredentials.map { it.user }

    fun createStaffAccount(request: CreateStaffAccountRequest): User {
        val cleanEmail = request.email.trim().lowercase()
        if (staffCredentials.any { it.user.email.equals(cleanEmail, ignoreCase = true) }) {
            throw IllegalStateException("Email này đã được sử dụng trên hệ thống")
        }
        val roleLower = request.role.trim().lowercase()
        if (roleLower != "seller" && roleLower != "accountant" && roleLower != "admin") {
            throw IllegalArgumentException("Quyền phân hệ không hợp lệ")
        }
        val newUser = User(
            id = (9000 + staffCredentials.size + 1).toLong(),
            publicId = "usr_${roleLower}_${UUID.randomUUID().toString().take(6)}",
            googleId = "staff_${System.currentTimeMillis()}",
            email = cleanEmail,
            name = request.name.trim(),
            avatarUrl = "https://api.dicebear.com/7.x/bottts/svg?seed=${cleanEmail.substringBefore("@")}",
            points = 0,
            phone = request.phone?.trim(),
            address = request.address?.trim(),
            role = roleLower,
            createdAt = Instant.now().toString()
        )
        staffCredentials.add(0, MockStaffCred(newUser, request.password))
        return newUser
    }

    fun updateStaffRole(publicId: String, newRole: String): User {
        val idx = staffCredentials.indexOfFirst { it.user.publicId == publicId }
        if (idx < 0) throw IllegalArgumentException("Không tìm thấy tài khoản")
        val updated = staffCredentials[idx].user.copy(role = newRole.trim().lowercase())
        staffCredentials[idx] = staffCredentials[idx].copy(user = updated)
        return updated
    }

    fun createOrder(request: CreateOrderRequest): Order {
        val num = "CF-${System.currentTimeMillis().toString().takeLast(6)}"
        val payCode = if (request.paymentMethod == "QR_TRANSFER") num.replace("-", "") else null
        val order = Order(
            id = "ord_${UUID.randomUUID().toString().take(8)}",
            publicId = "ord_pub_${UUID.randomUUID().toString().take(8)}",
            orderNumber = num,
            orderType = request.orderType,
            userPublicId = request.userPublicId,
            customerName = request.customerName,
            customerPhone = request.customerPhone,
            deliveryAddress = request.deliveryAddress,
            customerNote = request.customerNote,
            items = request.items.mapIndexed { i, it ->
                OrderItem("oi_$i", it.productPublicId, it.productPublicId, it.productName, it.unitPrice, it.quantity, it.customizationNote, it.totalPrice)
            },
            subtotal = request.subtotal,
            tax = request.tax,
            deliveryFee = request.deliveryFee,
            discount = request.discount,
            voucherCode = request.voucherCode,
            voucherDiscount = request.voucherDiscount,
            pointsUsed = request.pointsUsed,
            pointsDiscount = request.pointsDiscount,
            pointsEarned = request.pointsEarned ?: (request.totalAmount * 0.05).toInt(),
            totalAmount = request.totalAmount,
            status = request.status ?: "PENDING",
            paymentMethod = request.paymentMethod,
            paymentStatus = request.paymentStatus,
            paymentCode = payCode,
            cashierName = request.cashierName ?: "Mobile App",
            createdAt = Instant.now().toString(),
            updatedAt = Instant.now().toString()
        )
        orders.add(0, order)
        return order
    }

    fun createExpense(req: CreateExpenseRequest): Expense {
        val exp = Expense(
            id = "exp_${UUID.randomUUID().toString().take(8)}",
            title = req.title.trim(),
            category = req.category.uppercase(),
            expenseType = req.expenseType.uppercase(),
            amount = req.amount,
            vendor = req.vendor?.trim(),
            paymentMethod = req.paymentMethod.uppercase(),
            referenceCode = req.referenceCode?.trim(),
            expenseDate = req.expenseDate,
            note = req.note?.trim(),
            createdBy = req.createdBy ?: "Kế toán Mobile",
            createdAt = Instant.now().toString()
        )
        expenses.add(0, exp)
        return exp
    }
}
