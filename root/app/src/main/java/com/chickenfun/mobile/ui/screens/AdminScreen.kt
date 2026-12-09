package com.chickenfun.mobile.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.data.model.Product
import com.chickenfun.mobile.ui.components.StaffPortalTopHeader
import com.chickenfun.mobile.ui.components.StatusPillBadge
import com.chickenfun.mobile.ui.theme.AccentAmber
import com.chickenfun.mobile.ui.theme.BlueAccent
import com.chickenfun.mobile.ui.theme.BrandRed
import com.chickenfun.mobile.ui.theme.CreamBg
import com.chickenfun.mobile.ui.theme.EmeraldAccent
import com.chickenfun.mobile.ui.theme.InkDark
import com.chickenfun.mobile.ui.theme.RedSoftBg
import com.chickenfun.mobile.ui.theme.StoneMuted
import com.chickenfun.mobile.ui.theme.WarmBorder
import com.chickenfun.mobile.ui.viewmodel.StoreUiState
import com.chickenfun.mobile.ui.viewmodel.StoreViewModel
import com.chickenfun.mobile.util.AppStrings
import com.chickenfun.mobile.util.FormatUtils
import com.chickenfun.mobile.util.RbacUtils
import kotlinx.coroutines.launch

@Composable
fun AdminPortalScreen(
    state: StoreUiState,
    viewModel: StoreViewModel
) {
    val strings = AppStrings.forLang(state.language)
    var activeTab by remember { mutableIntStateOf(0) } // 0: Orders | 1: Products | 2: Vouchers | 3: Staff | 4: Settings
    var editingProduct by remember { mutableStateOf<Product?>(null) }

    LaunchedEffect(activeTab) {
        if (activeTab == 3) viewModel.loadStaffAccounts()
    }

    val totalRevenue = state.orders.sumOf { it.totalAmount }
    val totalOrders = state.orders.size
    val avgOrder = if (totalOrders > 0) totalRevenue / totalOrders else 0.0
    val totalPoints = state.orders.sumOf { it.pointsEarned }

    Scaffold(
        containerColor = CreamBg,
        topBar = {
            Column {
                // Admin header allows Admin-only preview of Customer Web + Logout (no POS/Accountant links)
                StaffPortalTopHeader(
                    badgeText = "ADM",
                    badgeColor = BrandRed,
                    title = strings.adminTitle,
                    subtitle = state.currentUser?.name ?: "Administrator",
                    language = state.language,
                    isMock = state.isMockMode,
                    onToggleMock = { viewModel.toggleMockMode() },
                    onSelectLang = { viewModel.setLanguage(it) },
                    onLogout = { viewModel.logout() },
                    extraActionLabel = strings.menuTab,
                    onExtraAction = { viewModel.switchPortalRole(AppRole.CUSTOMER) }
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color.White)
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    listOf(
                        0 to strings.adminOrdersTab,
                        1 to strings.adminProductsTab,
                        2 to strings.adminVouchersTab,
                        3 to strings.adminStaffTab,
                        4 to strings.adminSettingsTab
                    ).forEach { (idx, label) ->
                        val active = activeTab == idx
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (active) InkDark else CreamBg)
                                .clickable { activeTab = idx }
                                .padding(horizontal = 12.dp, vertical = 8.dp)
                        ) {
                            Text(label, color = if (active) Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            // Compact KPI Strip
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                AdminKpiCard("Doanh thu", FormatUtils.formatVnd(totalRevenue), BrandRed)
                AdminKpiCard("Đơn hàng", "$totalOrders", AccentAmber)
                AdminKpiCard("TB / Đơn", FormatUtils.formatVnd(avgOrder), BlueAccent)
                AdminKpiCard("Điểm đã tặng", "${FormatUtils.formatNumber(totalPoints)} pts", EmeraldAccent)
            }

            when (activeTab) {
                0 -> {
                    var statusFilter by remember { mutableStateOf("all") }
                    val filtered = state.orders.filter { statusFilter == "all" || it.status == statusFilter }
                    LazyColumn(
                        contentPadding = PaddingValues(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxSize()
                    ) {
                        item {
                            Row(
                                modifier = Modifier.horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                listOf("all", "PENDING", "PREPARING", "READY", "DELIVERING", "COMPLETED", "CANCELLED").forEach { st ->
                                    val active = statusFilter == st
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(if (active) BrandRed else Color.White)
                                            .clickable { statusFilter = st }
                                            .padding(horizontal = 10.dp, vertical = 6.dp)
                                    ) {
                                        Text(if (st == "all") strings.allLabel else st, color = if (active) Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                    }
                                }
                            }
                        }
                        items(filtered, key = { it.id }) { order ->
                            val nextStatus = when (order.status) {
                                "PENDING" -> "PREPARING"
                                "PREPARING" -> "READY"
                                "READY" -> "DELIVERING"
                                "DELIVERING" -> "COMPLETED"
                                else -> null
                            }
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
                            ) {
                                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Text(order.orderNumber, fontWeight = FontWeight.Black, fontSize = 13.sp)
                                        StatusPillBadge(order.status, order.status)
                                    }
                                    Text("${order.customerName} • ${order.orderType} • ${FormatUtils.formatVnd(order.totalAmount)}", fontSize = 12.sp, color = StoneMuted)
                                    if (nextStatus != null) {
                                        Button(
                                            onClick = { viewModel.updateOrderStatus(order.id, nextStatus) },
                                            colors = ButtonDefaults.buttonColors(containerColor = InkDark),
                                            shape = RoundedCornerShape(10.dp)
                                        ) {
                                            Text("Chuyển trạng thái -> $nextStatus", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                1 -> {
                    LazyColumn(
                        contentPadding = PaddingValues(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxSize()
                    ) {
                        items(state.products, key = { it.id }) { product ->
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
                            ) {
                                Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                                    AsyncImage(
                                        model = product.imageUrl,
                                        contentDescription = product.code,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier
                                            .size(54.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                    )
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(product.name.localized(state.language), fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text("${product.code} • ${FormatUtils.formatVnd(product.price)}", fontSize = 12.sp, color = BrandRed, fontWeight = FontWeight.Black)
                                    }
                                    Switch(
                                        checked = product.inStock,
                                        onCheckedChange = { viewModel.toggleProductStock(product.id) },
                                        colors = SwitchDefaults.colors(checkedTrackColor = EmeraldAccent)
                                    )
                                    IconButton(onClick = { editingProduct = product }) {
                                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = InkDark)
                                    }
                                }
                            }
                        }
                    }
                }

                2 -> {
                    LazyColumn(
                        contentPadding = PaddingValues(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxSize()
                    ) {
                        items(state.vouchers, key = { it.id }) { v ->
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
                            ) {
                                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text("${v.code} • ${v.title.localized(state.language)}", fontWeight = FontWeight.Black, color = BrandRed, fontSize = 13.sp)
                                    Text(v.description.localized(state.language), fontSize = 12.sp, color = StoneMuted)
                                    Text("Đơn tối thiểu: ${FormatUtils.formatVnd(v.minOrderAmount)} • Chi phí: ${v.pointsCost} pts", fontSize = 11.sp, color = InkDark)
                                }
                            }
                        }
                    }
                }

                3 -> AdminStaffProvisioningSection(state = state, viewModel = viewModel)

                4 -> {
                    var apiUrlInput by remember(state.apiBaseUrl) { mutableStateOf(state.apiBaseUrl) }
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = Color.White,
                            modifier = Modifier
                                .fillMaxWidth()
                                .border(1.dp, WarmBorder, RoundedCornerShape(20.dp))
                        ) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Column {
                                        Text("Chế độ dữ liệu (Mock / Live API)", fontWeight = FontWeight.Black, fontSize = 14.sp)
                                        Text(if (state.isMockMode) strings.mockMode else strings.liveApi, fontSize = 12.sp, color = StoneMuted)
                                    }
                                    Switch(checked = state.isMockMode, onCheckedChange = { viewModel.toggleMockMode(it) })
                                }
                                OutlinedTextField(
                                    value = apiUrlInput,
                                    onValueChange = { apiUrlInput = it },
                                    label = { Text("API Gateway Base URL (Android)", fontSize = 12.sp) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.fillMaxWidth()
                                )
                                Button(
                                    onClick = { viewModel.updateApiBaseUrl(apiUrlInput) },
                                    colors = ButtonDefaults.buttonColors(containerColor = InkDark),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text("Lưu API Gateway URL", fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (editingProduct != null) {
        val target = editingProduct!!
        var nameVi by remember(target.id) { mutableStateOf(target.name.vi) }
        var priceStr by remember(target.id) { mutableStateOf(target.price.toLong().toString()) }
        AlertDialog(
            onDismissRequest = { editingProduct = null },
            title = { Text("Sửa món ${target.code}", fontWeight = FontWeight.Black) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = nameVi, onValueChange = { nameVi = it }, label = { Text("Tên món (VI)") })
                    OutlinedTextField(value = priceStr, onValueChange = { priceStr = it.filter(Char::isDigit) }, label = { Text("Giá (VNĐ)") })
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val parsed = priceStr.toDoubleOrNull() ?: target.price
                        viewModel.updateProduct(target.copy(name = target.name.copy(vi = nameVi), price = parsed))
                        editingProduct = null
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = BrandRed)
                ) { Text("Lưu") }
            },
            dismissButton = {
                TextButton(onClick = { editingProduct = null }) { Text("Hủy") }
            }
        )
    }
}

@Composable
private fun AdminKpiCard(title: String, value: String, color: Color) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        modifier = Modifier
            .width(150.dp)
            .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = StoneMuted)
            Text(value, fontSize = 15.sp, fontWeight = FontWeight.Black, color = color)
        }
    }
}

@Composable
private fun AdminStaffProvisioningSection(state: StoreUiState, viewModel: StoreViewModel) {
    val strings = AppStrings.forLang(state.language)
    val scope = rememberCoroutineScope()

    var staffName by remember { mutableStateOf("") }
    var staffEmail by remember { mutableStateOf("") }
    var staffPhone by remember { mutableStateOf("") }
    var staffPassword by remember { mutableStateOf("") }
    var selectedRole by remember { mutableStateOf("SELLER") }
    var isCreating by remember { mutableStateOf(false) }
    var formError by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        // Create Staff Account Form Card
        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(20.dp))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.PersonAdd, null, tint = BrandRed)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(strings.staffCreateTitle, fontWeight = FontWeight.Black, fontSize = 15.sp)
                    }

                    if (!formError.isNullOrBlank()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(RedSoftBg)
                                .padding(10.dp)
                        ) {
                            Text(formError!!, color = BrandRed, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    OutlinedTextField(
                        value = staffName,
                        onValueChange = { staffName = it; formError = null },
                        label = { Text("Họ và tên *", fontSize = 12.sp) },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = staffEmail,
                        onValueChange = { staffEmail = it; formError = null },
                        label = { Text("Email đăng nhập *", fontSize = 12.sp) },
                        leadingIcon = { Icon(Icons.Default.Email, null, modifier = Modifier.size(16.dp)) },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = staffPhone,
                            onValueChange = { staffPhone = it },
                            label = { Text("Số điện thoại", fontSize = 11.sp) },
                            leadingIcon = { Icon(Icons.Default.Phone, null, modifier = Modifier.size(15.dp)) },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = staffPassword,
                            onValueChange = { staffPassword = it; formError = null },
                            label = { Text("Mật khẩu (>=6)*", fontSize = 11.sp) },
                            leadingIcon = { Icon(Icons.Default.Lock, null, modifier = Modifier.size(15.dp)) },
                            visualTransformation = PasswordVisualTransformation(),
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        )
                    }

                    Text("Cấp quyền phân hệ", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    listOf(
                        "SELLER" to strings.staffRoleSeller,
                        "ACCOUNTANT" to strings.staffRoleAccountant,
                        "ADMIN" to strings.staffRoleAdmin
                    ).forEach { (rCode, rLabel) ->
                        val active = selectedRole == rCode
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (active) RedSoftBg else CreamBg)
                                .border(1.dp, if (active) BrandRed else WarmBorder, RoundedCornerShape(12.dp))
                                .clickable { selectedRole = rCode }
                                .padding(horizontal = 12.dp, vertical = 10.dp)
                        ) {
                            Text(rLabel, color = if (active) BrandRed else InkDark, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }

                    Button(
                        onClick = {
                            if (staffName.isBlank() || !staffEmail.contains("@") || staffPassword.length < 6) {
                                formError = "Nhập đầy đủ Họ tên, Email hợp lệ và Mật khẩu >= 6 ký tự"
                                return@Button
                            }
                            isCreating = true
                            formError = null
                            scope.launch {
                                val res = viewModel.createStaffAccount(staffName, staffEmail, staffPassword, staffPhone.ifBlank { null }, selectedRole)
                                isCreating = false
                                res.onSuccess {
                                    staffName = ""
                                    staffEmail = ""
                                    staffPhone = ""
                                    staffPassword = ""
                                }.onFailure { err ->
                                    formError = err.message ?: "Không thể tạo tài khoản"
                                }
                            }
                        },
                        enabled = !isCreating,
                        colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(46.dp)
                    ) {
                        if (isCreating) {
                            CircularProgressIndicator(color = Color.White, modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                        } else {
                            Text(strings.staffCreateBtn, fontWeight = FontWeight.Black, fontSize = 13.sp)
                        }
                    }
                }
            }
        }

        // Staff List Header
        item {
            Text("Danh sách tài khoản nhân sự (${state.staffAccounts.size})", fontWeight = FontWeight.Black, fontSize = 15.sp)
        }

        items(state.staffAccounts, key = { it.publicId }) { staff ->
            var roleMenuOpen by remember { mutableStateOf(false) }
            val currentRole = RbacUtils.normalizeRole(staff.role).name
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
            ) {
                Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    AsyncImage(
                        model = staff.avatarUrl,
                        contentDescription = staff.name,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(staff.name, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Text(staff.email, fontFamily = FontFamily.Monospace, fontSize = 11.sp, color = StoneMuted)
                        Spacer(modifier = Modifier.height(4.dp))
                        StatusPillBadge(currentRole, currentRole)
                    }
                    Box {
                        TextButton(onClick = { roleMenuOpen = true }) {
                            Text("Đổi quyền", color = BrandRed, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        }
                        DropdownMenu(expanded = roleMenuOpen, onDismissRequest = { roleMenuOpen = false }) {
                            listOf("SELLER", "ACCOUNTANT", "ADMIN").forEach { roleOpt ->
                                DropdownMenuItem(
                                    text = { Text(roleOpt, fontWeight = FontWeight.Bold) },
                                    onClick = {
                                        viewModel.updateStaffRole(staff.publicId, roleOpt)
                                        roleMenuOpen = false
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
