package com.chickenfun.mobile.ui.screens

import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.QrCode2
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chickenfun.mobile.data.model.CreateExpenseRequest
import com.chickenfun.mobile.data.model.DailyRevenuePoint
import com.chickenfun.mobile.ui.components.StaffPortalTopHeader
import com.chickenfun.mobile.ui.components.StatusPillBadge
import com.chickenfun.mobile.ui.theme.AccentAmber
import com.chickenfun.mobile.ui.theme.BlueAccent
import com.chickenfun.mobile.ui.theme.BrandRed
import com.chickenfun.mobile.ui.theme.CreamBg
import com.chickenfun.mobile.ui.theme.EmeraldAccent
import com.chickenfun.mobile.ui.theme.EmeraldSoftBg
import com.chickenfun.mobile.ui.theme.InkDark
import com.chickenfun.mobile.ui.theme.RedSoftBg
import com.chickenfun.mobile.ui.theme.StoneMuted
import com.chickenfun.mobile.ui.theme.WarmBorder
import com.chickenfun.mobile.ui.viewmodel.StoreUiState
import com.chickenfun.mobile.ui.viewmodel.StoreViewModel
import com.chickenfun.mobile.util.AppStrings
import com.chickenfun.mobile.util.FinanceUtils
import com.chickenfun.mobile.util.FormatUtils
import kotlinx.coroutines.launch
import kotlin.math.max

@Composable
fun AccountantPortalScreen(
    state: StoreUiState,
    viewModel: StoreViewModel
) {
    val strings = AppStrings.forLang(state.language)
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    var activeSection by remember { mutableIntStateOf(0) } // 0: Overview, 1: Expenses, 2: Trading, 3: Orders, 4: SePay
    var showAddExpenseDialog by remember { mutableStateOf(false) }

    val summary = remember(state.orders, state.expenses) {
        FinanceUtils.computeFinanceSummaryFromOrders(state.orders, expenses = state.expenses)
    }

    val drawerItems = listOf(
        0 to strings.accOverview,
        1 to "${strings.accExpenses} (${state.expenses.size})",
        2 to strings.accTrading,
        3 to "${strings.accOrders} (${state.orders.size})",
        4 to strings.accSepay
    )

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(drawerContainerColor = Color.White) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(strings.accountantTitle, fontWeight = FontWeight.Black, fontSize = 17.sp, color = InkDark)
                    HorizontalDivider(color = WarmBorder)
                    // Strictly isolated: ZERO cross-portal links inside Accountant Drawer
                    drawerItems.forEach { (idx, label) ->
                        NavigationDrawerItem(
                            label = { Text(label, fontWeight = FontWeight.Bold, fontSize = 13.sp) },
                            selected = activeSection == idx,
                            onClick = {
                                activeSection = idx
                                scope.launch { drawerState.close() }
                            },
                            colors = NavigationDrawerItemDefaults.colors(
                                selectedContainerColor = EmeraldSoftBg,
                                selectedTextColor = EmeraldAccent
                            )
                        )
                    }
                }
            }
        }
    ) {
        Scaffold(
            containerColor = CreamBg,
            topBar = {
                Column {
                    // Strictly isolated Accountant Header: ZERO cross-portal links
                    StaffPortalTopHeader(
                        badgeText = "ACC",
                        badgeColor = EmeraldAccent,
                        title = strings.accountantTitle,
                        subtitle = state.currentUser?.name ?: "Kế Toán",
                        language = state.language,
                        isMock = state.isMockMode,
                        onToggleMock = { viewModel.toggleMockMode() },
                        onSelectLang = { viewModel.setLanguage(it) },
                        onLogout = { viewModel.logout() }
                    )

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Color.White)
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) {
                            Icon(Icons.Default.Menu, contentDescription = "Sidebar", tint = InkDark)
                        }
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            drawerItems.forEach { (idx, label) ->
                                val active = activeSection == idx
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(if (active) EmeraldAccent else CreamBg)
                                        .clickable { activeSection = idx }
                                        .padding(horizontal = 10.dp, vertical = 7.dp)
                                ) {
                                    Text(label, color = if (active) Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                }
                            }
                        }
                    }
                }
            }
        ) { padding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
            ) {
                when (activeSection) {
                    0 -> AccountantOverviewSection(summary = summary, strings = strings)
                    1 -> AccountantExpensesSection(
                        state = state,
                        onAddClick = { showAddExpenseDialog = true },
                        onDelete = { viewModel.deleteExpense(it) }
                    )
                    2 -> AccountantTradingSection(state = state)
                    3 -> AccountantOrdersSection(state = state, viewModel = viewModel)
                    4 -> AccountantSepaySection(state = state, summary = summary)
                }
            }
        }
    }

    if (showAddExpenseDialog) {
        var title by remember { mutableStateOf("") }
        var amountStr by remember { mutableStateOf("") }
        var vendor by remember { mutableStateOf("") }
        var expType by remember { mutableStateOf("PURCHASE") }
        var category by remember { mutableStateOf("INGREDIENTS") }
        AlertDialog(
            onDismissRequest = { showAddExpenseDialog = false },
            title = { Text("Thêm khoản chi mới", fontWeight = FontWeight.Black) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Tên khoản chi *") })
                    OutlinedTextField(value = amountStr, onValueChange = { amountStr = it.filter(Char::isDigit) }, label = { Text("Số tiền (VNĐ) *") })
                    OutlinedTextField(value = vendor, onValueChange = { vendor = it }, label = { Text("Nhà cung cấp") })
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("PURCHASE" to "Nhập hàng", "OPERATING" to "Vận hành").forEach { (k, lbl) ->
                            val active = expType == k
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (active) EmeraldSoftBg else CreamBg)
                                    .border(1.dp, if (active) EmeraldAccent else WarmBorder, RoundedCornerShape(10.dp))
                                    .clickable { expType = k }
                                    .padding(vertical = 8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(lbl, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                            }
                        }
                    }
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf("INGREDIENTS", "PACKAGING", "UTILITIES", "STAFF", "RENT").forEach { cat ->
                            val active = category == cat
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (active) InkDark else CreamBg)
                                    .clickable { category = cat }
                                    .padding(horizontal = 8.dp, vertical = 5.dp)
                            ) {
                                Text(cat, color = if (active) Color.White else StoneMuted, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val amt = amountStr.toDoubleOrNull() ?: 0.0
                        if (title.isNotBlank() && amt > 0) {
                            viewModel.addExpense(
                                CreateExpenseRequest(
                                    title = title,
                                    category = category,
                                    expenseType = expType,
                                    amount = amt,
                                    vendor = vendor.ifBlank { null },
                                    expenseDate = "2026-12-09",
                                    createdBy = state.currentUser?.name
                                )
                            )
                            showAddExpenseDialog = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = EmeraldAccent)
                ) { Text("Lưu khoản chi") }
            },
            dismissButton = {
                TextButton(onClick = { showAddExpenseDialog = false }) { Text("Hủy") }
            }
        )
    }
}

@Composable
private fun AccountantOverviewSection(
    summary: com.chickenfun.mobile.data.model.FinanceSummary,
    strings: com.chickenfun.mobile.util.LocalizedStrings
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            FinanceKpiBox(strings.netRevenue, FormatUtils.formatVnd(summary.netPaidRevenue), EmeraldAccent, Modifier.weight(1f))
            FinanceKpiBox(strings.totalExpenses, FormatUtils.formatVnd(summary.totalExpenses), BrandRed, Modifier.weight(1f))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            FinanceKpiBox(
                strings.netProfit,
                FormatUtils.formatVnd(summary.netProfit),
                if (summary.netProfit >= 0) EmeraldAccent else BrandRed,
                Modifier.weight(1f)
            )
            FinanceKpiBox(strings.pendingReceivable, FormatUtils.formatVnd(summary.pendingReceivable), AccentAmber, Modifier.weight(1f))
        }

        // Daily Revenue vs Expense Bar Chart (Custom Compose Canvas)
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(20.dp))
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Biểu đồ Doanh thu & Chi phí theo ngày", fontWeight = FontWeight.Black, fontSize = 14.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(modifier = Modifier.size(10.dp).background(EmeraldAccent, RoundedCornerShape(3.dp)))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Thu vào", fontSize = 11.sp, color = StoneMuted)
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(modifier = Modifier.size(10.dp).background(BrandRed, RoundedCornerShape(3.dp)))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Chi phí", fontSize = 11.sp, color = StoneMuted)
                    }
                }
                RevenueExpenseBarChart(points = summary.dailyRevenue)
            }
        }

        // Payment Method Breakdown
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(20.dp))
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Cơ cấu theo Phương thức thanh toán", fontWeight = FontWeight.Black, fontSize = 14.sp)
                summary.paymentMethodBreakdown.forEach { stat ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${stat.paymentMethod} (${stat.orderCount} đơn)", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Text(FormatUtils.formatVnd(stat.totalAmount), fontSize = 12.sp, fontWeight = FontWeight.Black, color = InkDark)
                    }
                }
            }
        }
    }
}

@Composable
private fun RevenueExpenseBarChart(points: List<DailyRevenuePoint>) {
    if (points.isEmpty()) {
        Text("Chưa có dữ liệu biểu đồ", fontSize = 12.sp, color = StoneMuted)
        return
    }
    val maxVal = max(1.0, points.maxOf { max(it.paidRevenue, it.expenseTotal) })
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(150.dp)
                .padding(top = 8.dp)
        ) {
            val slotWidth = size.width / points.size
            val barWidth = (slotWidth * 0.3f).coerceAtLeast(10f)
            points.forEachIndexed { idx, p ->
                val centerX = slotWidth * idx + slotWidth / 2f
                val revHeight = ((p.paidRevenue / maxVal) * size.height).toFloat()
                val expHeight = ((p.expenseTotal / maxVal) * size.height).toFloat()

                drawRect(
                    color = EmeraldAccent,
                    topLeft = Offset(centerX - barWidth - 3f, size.height - revHeight),
                    size = Size(barWidth, revHeight)
                )
                drawRect(
                    color = BrandRed,
                    topLeft = Offset(centerX + 3f, size.height - expHeight),
                    size = Size(barWidth, expHeight)
                )
            }
        }
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
            points.forEach { p ->
                Text(p.date.takeLast(5), fontSize = 10.sp, color = StoneMuted, fontFamily = FontFamily.Monospace)
            }
        }
    }
}

@Composable
private fun FinanceKpiBox(label: String, value: String, color: Color, modifier: Modifier = Modifier) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        modifier = modifier.border(1.dp, WarmBorder, RoundedCornerShape(18.dp))
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = StoneMuted)
            Text(value, fontSize = 15.sp, fontWeight = FontWeight.Black, color = color)
        }
    }
}

@Composable
private fun AccountantExpensesSection(
    state: StoreUiState,
    onAddClick: () -> Unit,
    onDelete: (String) -> Unit
) {
    val strings = AppStrings.forLang(state.language)
    LazyColumn(
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Danh sách Khoản chi (${state.expenses.size})", fontWeight = FontWeight.Black, fontSize = 16.sp)
                Button(
                    onClick = onAddClick,
                    colors = ButtonDefaults.buttonColors(containerColor = EmeraldAccent),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.Default.Add, null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(strings.addExpenseBtn, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
        items(state.expenses, key = { it.id }) { exp ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
            ) {
                Row(modifier = Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(exp.title, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Text("${exp.expenseType} • ${exp.category} • ${exp.expenseDate}", fontSize = 11.sp, color = StoneMuted)
                        if (!exp.vendor.isNullOrBlank()) Text("NCC: ${exp.vendor}", fontSize = 11.sp, color = StoneMuted)
                        Text("-${FormatUtils.formatVnd(exp.amount)}", fontWeight = FontWeight.Black, color = BrandRed, fontSize = 14.sp)
                    }
                    IconButton(onClick = { onDelete(exp.id) }) {
                        Icon(Icons.Default.DeleteOutline, null, tint = BrandRed)
                    }
                }
            }
        }
    }
}

@Composable
private fun AccountantTradingSection(state: StoreUiState) {
    var filter by remember { mutableStateOf("ALL") }
    val entries = remember(state.orders, state.expenses, filter) {
        FinanceUtils.buildTradingLedger(state.orders, state.expenses).filter {
            when (filter) {
                "SALE" -> it.flowType == "SALE"
                "PURCHASE" -> it.flowType != "SALE"
                else -> true
            }
        }
    }
    LazyColumn(
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("ALL" to "Tất cả", "SALE" to "Bán ra (+)", "PURCHASE" to "Mua vào / Chi (-)").forEach { (k, lbl) ->
                    val active = filter == k
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (active) InkDark else Color.White)
                            .clickable { filter = k }
                            .padding(horizontal = 12.dp, vertical = 7.dp)
                    ) {
                        Text(lbl, color = if (active) Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                    }
                }
            }
        }
        items(entries, key = { it.id }) { entry ->
            val isSale = entry.flowType == "SALE"
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text("${entry.refCode} • ${entry.partner}", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Text(entry.detail, fontSize = 11.sp, color = StoneMuted)
                        Text(entry.date, fontSize = 10.sp, color = StoneMuted)
                    }
                    Text(
                        text = "${if (isSale) "+" else "-"}${FormatUtils.formatVnd(entry.amount)}",
                        color = if (isSale) EmeraldAccent else BrandRed,
                        fontWeight = FontWeight.Black,
                        fontSize = 13.sp
                    )
                }
            }
        }
    }
}

@Composable
private fun AccountantOrdersSection(state: StoreUiState, viewModel: StoreViewModel) {
    val strings = AppStrings.forLang(state.language)
    LazyColumn(
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        items(state.orders, key = { it.id }) { o ->
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(18.dp))
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${o.orderNumber} (${o.customerName})", fontWeight = FontWeight.Black, fontSize = 13.sp)
                        StatusPillBadge(o.paymentStatus, o.paymentStatus)
                    }
                    Text("Tạm tính: ${FormatUtils.formatVnd(o.subtotal)} • VAT: ${FormatUtils.formatVnd(o.tax)} • Ship: ${FormatUtils.formatVnd(o.deliveryFee)}", fontSize = 11.sp, color = StoneMuted)
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Tổng thu: ${FormatUtils.formatVnd(o.totalAmount)}", fontWeight = FontWeight.Black, color = BrandRed, fontSize = 14.sp)
                        if (o.paymentStatus != "PAID" && o.status != "CANCELLED") {
                            Button(
                                onClick = { viewModel.reconcileOrderPayment(o.id, "PAID") },
                                colors = ButtonDefaults.buttonColors(containerColor = EmeraldAccent),
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Icon(Icons.Default.CheckCircle, null, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(strings.reconcilePaidBtn, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AccountantSepaySection(state: StoreUiState, summary: com.chickenfun.mobile.data.model.FinanceSummary) {
    val qrOrders = state.orders.filter { it.paymentMethod == "QR_TRANSFER" }
    LazyColumn(
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color(0xFF064E3B),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.QrCode2, null, tint = Color(0xFF6EE7B7))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("SePay VietQR Receiving Account", color = Color.White, fontWeight = FontWeight.Black, fontSize = 14.sp)
                    }
                    Text("${state.sepayConfig.bankCode} • ${state.sepayConfig.accountNumber}", color = Color(0xFFA7F3D0), fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                    Text("Chủ TK: ${state.sepayConfig.accountName}", color = Color(0xFFD1FAE5), fontSize = 12.sp)
                    Text("Đã khớp Webhook: ${summary.sepayReconciledCount} giao dịch (${FormatUtils.formatVnd(summary.sepayReconciledAmount)})", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }
        }
        items(qrOrders, key = { it.id }) { o ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
            ) {
                Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column {
                        Text(o.paymentCode ?: o.orderNumber, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, fontSize = 13.sp)
                        Text("SePay TX: ${o.sepayTransactionId ?: "Đang chờ"}", fontSize = 11.sp, color = StoneMuted)
                        Text(FormatUtils.formatVnd(o.totalAmount), fontWeight = FontWeight.Bold, color = BrandRed, fontSize = 13.sp)
                    }
                    StatusPillBadge(o.paymentStatus, o.paymentStatus)
                }
            }
        }
    }
}
