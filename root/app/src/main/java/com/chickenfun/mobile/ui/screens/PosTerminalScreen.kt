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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.PointOfSale
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.chickenfun.mobile.data.model.CartItem
import com.chickenfun.mobile.data.model.Product
import com.chickenfun.mobile.ui.components.StaffPortalTopHeader
import com.chickenfun.mobile.ui.components.StatusPillBadge
import com.chickenfun.mobile.ui.theme.AccentAmber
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
import java.util.UUID
import kotlin.math.round

@Composable
fun PosTerminalScreen(
    state: StoreUiState,
    viewModel: StoreViewModel
) {
    val strings = AppStrings.forLang(state.language)
    var activeTab by remember { mutableIntStateOf(0) } // 0: Ticket | 1: Kitchen Queue
    var selectedCatId by remember { mutableStateOf("all") }
    var search by remember { mutableStateOf("") }

    val ticketItems = remember { mutableStateListOf<CartItem>() }
    var orderType by remember { mutableStateOf("DINE_IN") }
    var paymentMethod by remember { mutableStateOf("CASH") }
    var customerName by remember { mutableStateOf("Khách tại quầy") }
    var customerPhone by remember { mutableStateOf("") }

    fun addProductToTicket(p: Product) {
        val idx = ticketItems.indexOfFirst { it.productId == p.id }
        if (idx >= 0) {
            val cur = ticketItems[idx]
            val nextQty = cur.quantity + 1
            ticketItems[idx] = cur.copy(quantity = nextQty, totalPrice = nextQty * p.price)
        } else {
            ticketItems.add(
                CartItem(
                    cartItemId = "pos_${UUID.randomUUID().toString().take(6)}",
                    productId = p.id,
                    productPublicId = p.publicId,
                    product = p,
                    quantity = 1,
                    unitPrice = p.price,
                    totalPrice = p.price
                )
            )
        }
    }

    Scaffold(
        containerColor = CreamBg,
        topBar = {
            Column {
                // Strictly isolated POS Header: ZERO cross-role switchers
                StaffPortalTopHeader(
                    badgeText = "POS",
                    badgeColor = AccentAmber,
                    title = strings.posTitle,
                    subtitle = state.currentUser?.name ?: "Lễ Tân POS",
                    language = state.language,
                    isMock = state.isMockMode,
                    onToggleMock = { viewModel.toggleMockMode() },
                    onSelectLang = { viewModel.setLanguage(it) },
                    onLogout = { viewModel.logout() }
                )

                // Workspace Tab Bar
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color.White)
                        .padding(8.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf(
                        0 to "${strings.posCreateTicket} (${ticketItems.sumOf { it.quantity }})",
                        1 to "${strings.posOrderQueue} (${state.orders.size})"
                    ).forEach { (idx, label) ->
                        val active = activeTab == idx
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (active) InkDark else CreamBg)
                                .clickable { activeTab = idx }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(label, color = if (active) Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    ) { padding ->
        if (activeTab == 0) {
            val filtered = state.products.filter { p ->
                p.inStock &&
                    (selectedCatId == "all" || p.categoryId == selectedCatId) &&
                    (search.isBlank() || p.name.localized(state.language).lowercase().contains(search.lowercase()) || p.code.lowercase().contains(search.lowercase()))
            }

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = search,
                        onValueChange = { search = it },
                        placeholder = { Text(strings.searchPlaceholder, fontSize = 12.sp) },
                        leadingIcon = { Icon(Icons.Default.Search, null) },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (selectedCatId == "all") BrandRed else Color.White)
                                .clickable { selectedCatId = "all" }
                                .padding(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text(strings.allLabel, color = if (selectedCatId == "all") Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        }
                        state.categories.forEach { c ->
                            val active = selectedCatId == c.id
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (active) BrandRed else Color.White)
                                    .clickable { selectedCatId = c.id }
                                    .padding(horizontal = 12.dp, vertical = 6.dp)
                            ) {
                                Text(c.name.localized(state.language), color = if (active) Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                            }
                        }
                    }
                }

                LazyVerticalGrid(
                    columns = GridCells.Fixed(2),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    items(filtered, key = { it.id }) { p ->
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White,
                            modifier = Modifier
                                .fillMaxWidth()
                                .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
                                .clickable { addProductToTicket(p) }
                        ) {
                            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                AsyncImage(
                                    model = p.imageUrl,
                                    contentDescription = p.code,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier
                                        .height(82.dp)
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(12.dp))
                                )
                                Text(p.name.localized(state.language), fontWeight = FontWeight.Bold, fontSize = 12.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text(FormatUtils.formatVnd(p.price), color = BrandRed, fontWeight = FontWeight.Black, fontSize = 12.sp)
                                    Icon(Icons.Default.Add, null, tint = BrandRed, modifier = Modifier.size(18.dp))
                                }
                            }
                        }
                    }
                }

                // Bottom POS Ticket Checkout Bar
                if (ticketItems.isNotEmpty()) {
                    val subtotal = ticketItems.sumOf { it.totalPrice }
                    val tax = round(subtotal * 0.08)
                    val total = subtotal + tax
                    Surface(color = Color.White, shadowElevation = 10.dp) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            ticketItems.forEachIndexed { idx, item ->
                                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text("${item.quantity}x ${item.product.name.localized(state.language)}", fontSize = 12.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        IconButton(
                                            onClick = {
                                                if (item.quantity <= 1) ticketItems.removeAt(idx)
                                                else ticketItems[idx] = item.copy(quantity = item.quantity - 1, totalPrice = (item.quantity - 1) * item.unitPrice)
                                            },
                                            modifier = Modifier.size(26.dp)
                                        ) { Icon(Icons.Default.Remove, null, modifier = Modifier.size(14.dp)) }
                                        Text("${item.quantity}", fontWeight = FontWeight.Black, fontSize = 12.sp)
                                        IconButton(
                                            onClick = {
                                                ticketItems[idx] = item.copy(quantity = item.quantity + 1, totalPrice = (item.quantity + 1) * item.unitPrice)
                                            },
                                            modifier = Modifier.size(26.dp)
                                        ) { Icon(Icons.Default.Add, null, modifier = Modifier.size(14.dp)) }
                                    }
                                }
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                OutlinedTextField(
                                    value = customerName,
                                    onValueChange = { customerName = it },
                                    label = { Text("Khách / Bàn", fontSize = 11.sp) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.weight(1f)
                                )
                                OutlinedTextField(
                                    value = customerPhone,
                                    onValueChange = { customerPhone = it },
                                    label = { Text("SĐT", fontSize = 11.sp) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.weight(1f)
                                )
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                listOf("CASH" to "Tiền mặt", "QR_TRANSFER" to "VietQR", "CARD" to "Thẻ").forEach { (m, lbl) ->
                                    val active = paymentMethod == m
                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(if (active) RedSoftBg else CreamBg)
                                            .border(1.dp, if (active) BrandRed else WarmBorder, RoundedCornerShape(10.dp))
                                            .clickable { paymentMethod = m }
                                            .padding(vertical = 7.dp),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(lbl, color = if (active) BrandRed else InkDark, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                    }
                                }
                            }
                            Button(
                                onClick = {
                                    viewModel.submitPosOrder(ticketItems.toList(), orderType, paymentMethod, customerName, customerPhone)
                                    ticketItems.clear()
                                    activeTab = 1
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(46.dp)
                            ) {
                                Text("${strings.posSubmitOrder} • ${FormatUtils.formatVnd(total)}", fontWeight = FontWeight.Black, fontSize = 13.sp)
                            }
                        }
                    }
                }
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
            ) {
                items(state.orders, key = { it.id }) { order ->
                    val nextStatus = when (order.status) {
                        "PENDING" -> "PREPARING"
                        "PREPARING" -> "READY"
                        "READY" -> if (order.orderType == "DELIVERY") "DELIVERING" else "COMPLETED"
                        "DELIVERING" -> "COMPLETED"
                        else -> null
                    }
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(1.dp, WarmBorder, RoundedCornerShape(18.dp))
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("${order.orderNumber} • ${order.customerName}", fontWeight = FontWeight.Black, fontSize = 13.sp)
                                StatusPillBadge(order.status, order.status)
                            }
                            Text("${order.items.size} món • ${order.orderType} • ${FormatUtils.formatVnd(order.totalAmount)}", fontSize = 12.sp, color = StoneMuted)
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                if (nextStatus != null) {
                                    Button(
                                        onClick = { viewModel.updateOrderStatus(order.id, nextStatus) },
                                        colors = ButtonDefaults.buttonColors(containerColor = InkDark),
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Text("Chuyển -> $nextStatus", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                                if (order.paymentStatus != "PAID") {
                                    Button(
                                        onClick = { viewModel.reconcileOrderPayment(order.id, "PAID") },
                                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldAccent),
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(Icons.Default.CheckCircle, null, modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Đã thu tiền", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
