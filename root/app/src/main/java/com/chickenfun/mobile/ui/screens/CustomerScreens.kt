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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.CreditCard
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LocalOffer
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Login
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.QrCode2
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.RestaurantMenu
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.VpnKey
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.data.model.CartCustomization
import com.chickenfun.mobile.data.model.CustomerTab
import com.chickenfun.mobile.data.model.Order
import com.chickenfun.mobile.data.model.Product
import com.chickenfun.mobile.data.model.Voucher
import com.chickenfun.mobile.ui.components.ChickenFunLogoBadge
import com.chickenfun.mobile.ui.components.LanguageSelectorPill
import com.chickenfun.mobile.ui.components.StatusPillBadge
import com.chickenfun.mobile.ui.theme.AccentAmber
import com.chickenfun.mobile.ui.theme.AmberSoftBg
import com.chickenfun.mobile.ui.theme.BrandRed
import com.chickenfun.mobile.ui.theme.CreamBg
import com.chickenfun.mobile.ui.theme.DarkPortalBg
import com.chickenfun.mobile.ui.theme.EmeraldAccent
import com.chickenfun.mobile.ui.theme.EmeraldSoftBg
import com.chickenfun.mobile.ui.theme.InkDark
import com.chickenfun.mobile.ui.theme.RedSoftBg
import com.chickenfun.mobile.ui.theme.StoneMuted
import com.chickenfun.mobile.ui.theme.WarmBorder
import com.chickenfun.mobile.ui.viewmodel.StoreUiState
import com.chickenfun.mobile.ui.viewmodel.StoreViewModel
import com.chickenfun.mobile.util.AppStrings
import com.chickenfun.mobile.util.FormatUtils
import com.chickenfun.mobile.util.NormalizedRole
import com.chickenfun.mobile.util.RbacUtils
import kotlin.math.min
import kotlin.math.round

@Composable
fun CustomerPortalScreen(
    state: StoreUiState,
    viewModel: StoreViewModel
) {
    val strings = AppStrings.forLang(state.language)

    if (state.selectedProduct != null) {
        ProductDetailView(
            product = state.selectedProduct,
            state = state,
            onBack = { viewModel.closeProductDetail() },
            onAddToCart = { prod, qty, custom ->
                viewModel.addToCart(prod, qty, custom)
                viewModel.closeProductDetail()
            }
        )
        return
    }

    if (state.activeOrder != null) {
        OrderTrackingSepayView(
            order = state.activeOrder,
            state = state,
            onBack = { viewModel.openActiveOrder(null) },
            onRefreshStatus = { viewModel.refreshOrderPaymentStatus(state.activeOrder.id) },
            onReorder = { viewModel.reorder(state.activeOrder) }
        )
        return
    }

    Scaffold(
        containerColor = CreamBg,
        topBar = {
            Surface(color = Color.White, shadowElevation = 2.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        ChickenFunLogoBadge(sizeDp = 34)
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Text("CHICKENFUN", fontWeight = FontWeight.Black, fontSize = 15.sp, color = InkDark)
                            Text(strings.appTagline, fontSize = 10.sp, color = StoneMuted)
                        }
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        if (RbacUtils.normalizeRole(state.currentUser?.role) == NormalizedRole.ADMIN) {
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(DarkPortalBg)
                                    .clickable { viewModel.switchPortalRole(AppRole.ADMIN) }
                                    .padding(horizontal = 8.dp, vertical = 6.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Default.AdminPanelSettings, contentDescription = null, tint = Color(0xFFF87171), modifier = Modifier.size(13.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Admin", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 10.sp)
                                }
                            }
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(CreamBg)
                                .border(1.dp, WarmBorder, RoundedCornerShape(10.dp))
                                .clickable { viewModel.setPortalSwitcherOpen(true) }
                                .padding(horizontal = 8.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Default.VpnKey, contentDescription = "Portal Gate", tint = StoneMuted, modifier = Modifier.size(14.dp))
                        }
                        LanguageSelectorPill(current = state.language, onSelect = { viewModel.setLanguage(it) })
                    }
                }
            }
        },
        bottomBar = {
            NavigationBar(containerColor = Color.White, tonalElevation = 8.dp) {
                val navItems = listOf(
                    Triple(CustomerTab.MENU, strings.menuTab, Icons.Default.RestaurantMenu),
                    Triple(CustomerTab.CART, strings.cartTab, Icons.Default.ShoppingBag),
                    Triple(CustomerTab.ORDERS, strings.ordersTab, Icons.Default.History),
                    Triple(CustomerTab.VOUCHERS, strings.vouchersTab, Icons.Default.LocalOffer),
                    Triple(CustomerTab.PROFILE, strings.profileTab, Icons.Default.Person)
                )
                navItems.forEach { (tab, label, icon) ->
                    NavigationBarItem(
                        selected = state.customerTab == tab,
                        onClick = { viewModel.setCustomerTab(tab) },
                        icon = {
                            if (tab == CustomerTab.CART && state.cartItemCount > 0) {
                                BadgedBox(badge = { Badge(containerColor = BrandRed) { Text("${state.cartItemCount}") } }) {
                                    Icon(icon, contentDescription = label)
                                }
                            } else {
                                Icon(icon, contentDescription = label)
                            }
                        },
                        label = { Text(label, fontSize = 10.sp, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = BrandRed,
                            selectedTextColor = BrandRed,
                            indicatorColor = RedSoftBg,
                            unselectedIconColor = StoneMuted,
                            unselectedTextColor = StoneMuted
                        )
                    )
                }
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            when (state.customerTab) {
                CustomerTab.MENU -> CustomerMenuTab(state = state, viewModel = viewModel)
                CustomerTab.CART -> CustomerCartCheckoutTab(state = state, viewModel = viewModel)
                CustomerTab.ORDERS -> CustomerOrdersTab(state = state, viewModel = viewModel)
                CustomerTab.VOUCHERS -> CustomerVouchersTab(state = state, viewModel = viewModel)
                CustomerTab.PROFILE -> CustomerProfileTab(state = state, viewModel = viewModel)
            }
        }
    }
}

@Composable
private fun CustomerMenuTab(state: StoreUiState, viewModel: StoreViewModel) {
    val strings = AppStrings.forLang(state.language)
    val filteredProducts = remember(state.products, state.selectedCategoryId, state.selectedQuickFilter, state.searchQuery) {
        state.products.filter { p ->
            val okCat = state.selectedCategoryId == "all" || p.categoryId == state.selectedCategoryId
            val okQuick = when (state.selectedQuickFilter) {
                "spicy" -> p.isSpicy
                "combo" -> p.isCombo
                else -> true
            }
            val q = state.searchQuery.trim().lowercase()
            val okSearch = q.isBlank() ||
                p.name.vi.lowercase().contains(q) ||
                p.name.en.lowercase().contains(q) ||
                p.code.lowercase().contains(q)
            okCat && okQuick && okSearch
        }
    }

    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        contentPadding = PaddingValues(14.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        // Hero Banner + Search + Category Chips span full 2 columns
        item(span = { androidx.compose.foundation.lazy.grid.GridItemSpan(2) }) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                // Dark Culinary Hero Banner matching Web HeroBanner.tsx
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(24.dp))
                        .background(Brush.linearGradient(listOf(Color(0xFF1C1512), Color(0xFF2A1D16))))
                        .padding(18.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(AccentAmber.copy(alpha = 0.2f))
                                .padding(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text(strings.heroBadge, color = Color(0xFFFCD34D), fontWeight = FontWeight.Bold, fontSize = 10.sp)
                        }
                        Text(strings.heroTitle, color = Color.White, fontWeight = FontWeight.Black, fontSize = 20.sp, lineHeight = 25.sp)
                        Text(strings.heroSub, color = Color(0xFFD6D3D1), fontSize = 12.sp)
                        Button(
                            onClick = { viewModel.setQuickFilter("combo") },
                            colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Text(strings.heroCta, fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }
                }

                OutlinedTextField(
                    value = state.searchQuery,
                    onValueChange = { viewModel.setSearchQuery(it) },
                    placeholder = { Text(strings.searchPlaceholder, fontSize = 12.sp) },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = StoneMuted) },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                )

                // Quick Filters + Category Chips
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf("all" to strings.allLabel, "combo" to strings.comboLabel, "spicy" to strings.spicyLabel).forEach { (key, label) ->
                        val active = state.selectedQuickFilter == key
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (active) InkDark else Color.White)
                                .border(1.dp, if (active) InkDark else WarmBorder, RoundedCornerShape(12.dp))
                                .clickable { viewModel.setQuickFilter(key) }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                        ) {
                            Text(label, color = if (active) Color.White else InkDark, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                    state.categories.forEach { cat ->
                        val active = state.selectedCategoryId == cat.id
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (active) BrandRed else Color.White)
                                .border(1.dp, if (active) BrandRed else WarmBorder, RoundedCornerShape(12.dp))
                                .clickable {
                                    viewModel.setCategoryFilter(if (active) "all" else cat.id)
                                }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                        ) {
                            Text(cat.name.localized(state.language), color = if (active) Color.White else StoneMuted, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        items(filteredProducts, key = { it.id }) { product ->
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                shadowElevation = 2.dp,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(20.dp))
                    .clickable { viewModel.openProductDetail(product) }
            ) {
                Column {
                    Box(modifier = Modifier.height(120.dp).fillMaxWidth()) {
                        AsyncImage(
                            model = product.imageUrl,
                            contentDescription = product.name.localized(state.language),
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        if (!product.inStock) {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .background(Color.Black.copy(alpha = 0.55f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(strings.soldOut, color = Color.White, fontWeight = FontWeight.Black, fontSize = 12.sp)
                            }
                        } else if (product.isSpicy || product.isCombo) {
                            Box(
                                modifier = Modifier
                                    .padding(8.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (product.isSpicy) BrandRed else AccentAmber)
                                    .padding(horizontal = 6.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    if (product.isSpicy) "SPICY" else "COMBO",
                                    color = Color.White,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 9.sp
                                )
                            }
                        }
                    }
                    Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = product.name.localized(state.language),
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = InkDark,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                            minLines = 2
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = FormatUtils.formatVnd(product.price),
                                color = BrandRed,
                                fontWeight = FontWeight.Black,
                                fontSize = 13.sp
                            )
                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (product.inStock) BrandRed else StoneMuted)
                                    .clickable(enabled = product.inStock) { viewModel.addToCart(product, 1) },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Add, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ProductDetailView(
    product: Product,
    state: StoreUiState,
    onBack: () -> Unit,
    onAddToCart: (Product, Int, CartCustomization) -> Unit
) {
    val strings = AppStrings.forLang(state.language)
    var spiceLevel by remember { mutableStateOf(if (product.isSpicy) "medium" else "original") }
    var size by remember { mutableStateOf("regular") }
    var side by remember { mutableStateOf("none") }
    var drink by remember { mutableStateOf("pepsi") }
    var note by remember { mutableStateOf("") }
    var qty by remember { mutableIntStateOf(1) }

    val extra = (if (spiceLevel == "extraHot") 5000.0 else 0.0) +
        (if (side == "pie") 15000.0 else 0.0) +
        (if (drink == "peachTea") 5000.0 else 0.0)
    val unitPrice = product.price + extra

    Scaffold(
        containerColor = CreamBg,
        bottomBar = {
            Surface(color = Color.White, shadowElevation = 10.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .clip(RoundedCornerShape(14.dp))
                            .background(CreamBg)
                            .border(1.dp, WarmBorder, RoundedCornerShape(14.dp))
                    ) {
                        IconButton(onClick = { if (qty > 1) qty-- }) { Icon(Icons.Default.Remove, null) }
                        Text("$qty", fontWeight = FontWeight.Black, fontSize = 15.sp)
                        IconButton(onClick = { qty++ }) { Icon(Icons.Default.Add, null) }
                    }
                    Button(
                        onClick = { onAddToCart(product, qty, CartCustomization(spiceLevel, size, side, drink, note)) },
                        enabled = product.inStock,
                        colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                    ) {
                        Text("${strings.addToCart} • ${FormatUtils.formatVnd(unitPrice * qty)}", fontWeight = FontWeight.Black, fontSize = 13.sp)
                    }
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
        ) {
            Box(modifier = Modifier.height(250.dp).fillMaxWidth()) {
                AsyncImage(
                    model = product.imageUrl,
                    contentDescription = product.name.localized(state.language),
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .padding(14.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.9f))
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = InkDark)
                }
            }

            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(product.name.localized(state.language), fontWeight = FontWeight.Black, fontSize = 20.sp, color = InkDark)
                Text(product.description.localized(state.language), fontSize = 13.sp, color = StoneMuted)
                Text(FormatUtils.formatVnd(unitPrice), fontWeight = FontWeight.Black, fontSize = 19.sp, color = BrandRed)

                OptionSelectorGroup(
                    title = strings.spiceLevel,
                    options = listOf("original" to "Nguyên bản", "medium" to "Cay vừa", "extraHot" to "Siêu cay (+5k)"),
                    selected = spiceLevel,
                    onSelect = { spiceLevel = it }
                )
                OptionSelectorGroup(
                    title = strings.sizeLabel,
                    options = listOf("regular" to "Tiêu chuẩn", "large" to "Lớn"),
                    selected = size,
                    onSelect = { size = it }
                )
                OptionSelectorGroup(
                    title = strings.sideLabel,
                    options = listOf("none" to "Không kèm", "fries" to "Khoai chiên", "pie" to "Bánh Pie (+15k)"),
                    selected = side,
                    onSelect = { side = it }
                )
                OptionSelectorGroup(
                    title = strings.drinkLabel,
                    options = listOf("pepsi" to "Pepsi", "sevenUp" to "7Up", "peachTea" to "Trà đào (+5k)"),
                    selected = drink,
                    onSelect = { drink = it }
                )
                OutlinedTextField(
                    value = note,
                    onValueChange = { note = it },
                    label = { Text(strings.noteLabel, fontSize = 12.sp) },
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
private fun OptionSelectorGroup(
    title: String,
    options: List<Pair<String, String>>,
    selected: String,
    onSelect: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = InkDark)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            options.forEach { (key, label) ->
                val active = selected == key
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (active) RedSoftBg else Color.White)
                        .border(1.dp, if (active) BrandRed else WarmBorder, RoundedCornerShape(12.dp))
                        .clickable { onSelect(key) }
                        .padding(vertical = 10.dp, horizontal = 6.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        label,
                        color = if (active) BrandRed else InkDark,
                        fontWeight = FontWeight.Bold,
                        fontSize = 11.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

@Composable
private fun CustomerCartCheckoutTab(state: StoreUiState, viewModel: StoreViewModel) {
    val strings = AppStrings.forLang(state.language)
    var orderType by remember { mutableStateOf("DELIVERY") }
    var paymentMethod by remember { mutableStateOf("QR_TRANSFER") }
    var voucherInput by remember { mutableStateOf("") }
    var note by remember { mutableStateOf("") }

    val selectedAddr = state.addresses.find { it.id == state.selectedAddressId } ?: state.addresses.firstOrNull()
    var guestName by remember(state.currentUser) { mutableStateOf(state.currentUser?.name ?: "") }
    var guestPhone by remember(state.currentUser) { mutableStateOf(state.currentUser?.phone ?: "") }
    var customAddress by remember(selectedAddr) {
        mutableStateOf(
            selectedAddr?.let { "${it.addressLine}, ${it.district.orEmpty()}, ${it.city.orEmpty()}" }
                ?: state.currentUser?.address.orEmpty()
        )
    }

    if (state.cart.isEmpty()) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Icon(Icons.Default.ShoppingBag, contentDescription = null, tint = StoneMuted, modifier = Modifier.size(48.dp))
                Text("Giỏ hàng của bạn đang trống", fontWeight = FontWeight.Bold, color = StoneMuted)
                Button(
                    onClick = { viewModel.setCustomerTab(CustomerTab.MENU) },
                    colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text("Khám phá thực đơn")
                }
            }
        }
        return
    }

    val subtotal = state.cartSubtotal
    val voucherDisc = state.voucherDiscountAmount
    val ptsDisc = state.pointsDiscountAmount
    val totalDisc = min(subtotal, voucherDisc + ptsDisc)
    val discountedSub = (subtotal - totalDisc).coerceAtLeast(0.0)
    val deliveryFee = if (orderType == "DELIVERY") 15000.0 else 0.0
    val vat = round(discountedSub * 0.08)
    val totalDue = (discountedSub + deliveryFee + vat).coerceAtLeast(0.0)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(strings.checkoutTitle, fontWeight = FontWeight.Black, fontSize = 19.sp, color = InkDark)

        // Cart Items
        state.cart.forEach { item ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(item.product.name.localized(state.language), fontWeight = FontWeight.Bold, fontSize = 13.sp, color = InkDark)
                        Text(FormatUtils.formatVnd(item.totalPrice), color = BrandRed, fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        IconButton(onClick = { viewModel.updateCartItemQty(item.cartItemId, -1) }) {
                            Icon(Icons.Default.Remove, null, modifier = Modifier.size(16.dp))
                        }
                        Text("${item.quantity}", fontWeight = FontWeight.Black)
                        IconButton(onClick = { viewModel.updateCartItemQty(item.cartItemId, 1) }) {
                            Icon(Icons.Default.Add, null, modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }

        // Order Type & Payment Method
        OptionSelectorGroup(
            title = "Hình thức nhận món",
            options = listOf("DELIVERY" to "Giao tận nơi", "TAKEAWAY" to "Mang về", "DINE_IN" to "Tại quán"),
            selected = orderType,
            onSelect = { orderType = it }
        )

        OutlinedTextField(
            value = guestName,
            onValueChange = { guestName = it },
            label = { Text("Người nhận", fontSize = 12.sp) },
            singleLine = true,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = guestPhone,
            onValueChange = { guestPhone = it },
            label = { Text("Số điện thoại", fontSize = 12.sp) },
            singleLine = true,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        )
        if (orderType == "DELIVERY") {
            OutlinedTextField(
                value = customAddress,
                onValueChange = { customAddress = it },
                label = { Text("Địa chỉ giao hàng", fontSize = 12.sp) },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )
        }

        // Voucher Input
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = voucherInput,
                onValueChange = { voucherInput = it },
                placeholder = { Text("Mã voucher (WELCOME20...)", fontSize = 12.sp) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = { viewModel.applyVoucherCode(voucherInput) },
                colors = ButtonDefaults.buttonColors(containerColor = InkDark),
                shape = RoundedCornerShape(14.dp)
            ) {
                Text(strings.applyVoucher, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
        }
        if (state.appliedVoucher != null) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(EmeraldSoftBg)
                    .padding(10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Voucher ${state.appliedVoucher.code}: -${FormatUtils.formatVnd(voucherDisc)}", color = EmeraldAccent, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Text(strings.removeLabel, color = BrandRed, fontWeight = FontWeight.Bold, fontSize = 12.sp, modifier = Modifier.clickable { viewModel.removeVoucher() })
            }
        }

        // Loyalty Points Slider
        if (state.currentUser != null && state.currentUser.points > 0) {
            val maxUsable = min(state.currentUser.points, (subtotal - voucherDisc).coerceAtLeast(0.0).toInt())
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(AmberSoftBg)
                    .padding(12.dp)
            ) {
                Text("${strings.usePoints}: ${FormatUtils.formatNumber(state.pointsToUse)} / ${FormatUtils.formatNumber(maxUsable)}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Slider(
                    value = state.pointsToUse.toFloat(),
                    onValueChange = { viewModel.setPointsToUse(it.toInt()) },
                    valueRange = 0f..maxUsable.coerceAtLeast(1).toFloat()
                )
            }
        }

        OptionSelectorGroup(
            title = "Phương thức thanh toán",
            options = listOf("QR_TRANSFER" to "VietQR SePay", "CASH" to "Tiền mặt", "CARD" to "Thẻ"),
            selected = paymentMethod,
            onSelect = { paymentMethod = it }
        )

        OutlinedTextField(
            value = note,
            onValueChange = { note = it },
            label = { Text("Ghi chú đơn hàng", fontSize = 12.sp) },
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        )

        // Summary Box
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(20.dp))
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                SummaryRow(strings.subtotal, FormatUtils.formatVnd(subtotal))
                SummaryRow(strings.vatLabel, FormatUtils.formatVnd(vat))
                SummaryRow(strings.shippingFee, FormatUtils.formatVnd(deliveryFee))
                if (totalDisc > 0) SummaryRow(strings.discountLabel, "-${FormatUtils.formatVnd(totalDisc)}", BrandRed)
                HorizontalDivider(color = WarmBorder, modifier = Modifier.padding(vertical = 4.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(strings.totalAmount, fontWeight = FontWeight.Black, fontSize = 15.sp, color = InkDark)
                    Text(FormatUtils.formatVnd(totalDue), fontWeight = FontWeight.Black, fontSize = 17.sp, color = BrandRed)
                }
            }
        }

        Button(
            onClick = {
                viewModel.placeCustomerOrder(orderType, paymentMethod, guestName, guestPhone, customAddress, note)
            },
            colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
        ) {
            Text("${strings.placeOrder} • ${FormatUtils.formatVnd(totalDue)}", fontWeight = FontWeight.Black, fontSize = 14.sp)
        }
    }
}

@Composable
private fun SummaryRow(label: String, value: String, valueColor: Color = InkDark) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, fontSize = 12.sp, color = StoneMuted)
        Text(value, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = valueColor)
    }
}

@Composable
private fun CustomerOrdersTab(state: StoreUiState, viewModel: StoreViewModel) {
    val myOrders = state.orders
    LazyColumn(
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Lịch sử đơn hàng (${myOrders.size})", fontWeight = FontWeight.Black, fontSize = 18.sp, color = InkDark)
                IconButton(onClick = { viewModel.refreshOrdersAndExpenses() }) {
                    Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = BrandRed)
                }
            }
        }
        items(myOrders, key = { it.id }) { order ->
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(18.dp))
                    .clickable { viewModel.openActiveOrder(order) }
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(order.orderNumber, fontWeight = FontWeight.Black, fontSize = 14.sp, color = InkDark)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            StatusPillBadge(order.status, order.status)
                            StatusPillBadge(order.paymentStatus, order.paymentStatus)
                        }
                    }
                    Text("${order.items.size} món • ${order.orderType} • ${order.paymentMethod}", fontSize = 12.sp, color = StoneMuted)
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(FormatUtils.formatVnd(order.totalAmount), fontWeight = FontWeight.Black, fontSize = 15.sp, color = BrandRed)
                        OutlinedButton(
                            onClick = { viewModel.reorder(order) },
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp)
                        ) {
                            Text("Đặt lại", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = InkDark)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun OrderTrackingSepayView(
    order: Order,
    state: StoreUiState,
    onBack: () -> Unit,
    onRefreshStatus: () -> Unit,
    onReorder: () -> Unit
) {
    val strings = AppStrings.forLang(state.language)
    val payCode = order.paymentCode ?: order.orderNumber.replace("-", "")
    val qrUrl = FormatUtils.buildSepayQrUrl(state.sepayConfig, order.totalAmount, payCode)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBg)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
            IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, null) }
            Text(order.orderNumber, fontWeight = FontWeight.Black, fontSize = 17.sp)
            IconButton(onClick = onRefreshStatus) { Icon(Icons.Default.Refresh, null, tint = BrandRed) }
        }

        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color.White,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(24.dp))
        ) {
            Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatusPillBadge("Trạng thái: ${order.status}", order.status)
                    StatusPillBadge("Thanh toán: ${order.paymentStatus}", order.paymentStatus)
                }
                Text(FormatUtils.formatVnd(order.totalAmount), fontWeight = FontWeight.Black, fontSize = 24.sp, color = BrandRed)

                if (order.paymentMethod == "QR_TRANSFER" && order.paymentStatus != "PAID") {
                    HorizontalDivider(color = WarmBorder)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.QrCode2, null, tint = EmeraldAccent)
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(strings.sepayTitle, fontWeight = FontWeight.Black, fontSize = 14.sp)
                    }
                    Text(strings.sepayHint, fontSize = 12.sp, color = StoneMuted)
                    AsyncImage(
                        model = qrUrl,
                        contentDescription = "VietQR SePay",
                        modifier = Modifier
                            .size(220.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .border(1.dp, WarmBorder, RoundedCornerShape(16.dp))
                    )
                    Text("${state.sepayConfig.bankCode} • ${state.sepayConfig.accountNumber}", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Text("Chủ TK: ${state.sepayConfig.accountName}", fontSize = 11.sp, color = StoneMuted)
                    Text("Nội dung CK: $payCode", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, color = BrandRed, fontSize = 13.sp)
                }
            }
        }

        Surface(
            shape = RoundedCornerShape(20.dp),
            color = Color.White,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(20.dp))
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Chi tiết món ăn", fontWeight = FontWeight.Black, fontSize = 14.sp)
                order.items.forEach { item ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${item.quantity}x ${item.productName.localized(state.language)}", fontSize = 12.sp, modifier = Modifier.weight(1f))
                        Text(FormatUtils.formatVnd(item.totalPrice), fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    }
                }
                HorizontalDivider(color = WarmBorder)
                SummaryRow("Tạm tính", FormatUtils.formatVnd(order.subtotal))
                SummaryRow("VAT", FormatUtils.formatVnd(order.tax))
                SummaryRow("Phí giao hàng", FormatUtils.formatVnd(order.deliveryFee))
                if (order.discount > 0) SummaryRow("Giảm giá", "-${FormatUtils.formatVnd(order.discount)}", BrandRed)
            }
        }

        Button(
            onClick = onReorder,
            colors = ButtonDefaults.buttonColors(containerColor = InkDark),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Đặt lại đơn này", fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun CustomerVouchersTab(state: StoreUiState, viewModel: StoreViewModel) {
    LazyColumn(
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Kho Voucher & Đổi Điểm", fontWeight = FontWeight.Black, fontSize = 18.sp, color = InkDark)
                Text(
                    "Số dư hiện có: ${FormatUtils.formatNumber(state.currentUser?.points ?: 0)} pts",
                    fontWeight = FontWeight.Bold,
                    color = AccentAmber,
                    fontSize = 13.sp
                )
            }
        }
        items(state.vouchers, key = { it.id }) { voucher ->
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(18.dp))
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(RedSoftBg)
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        ) {
                            Text(voucher.code, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, color = BrandRed, fontSize = 12.sp)
                        }
                        Text(voucher.title.localized(state.language), fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        Text(voucher.description.localized(state.language), fontSize = 11.sp, color = StoneMuted)
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Button(
                        onClick = { viewModel.redeemVoucher(voucher) },
                        colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text(if (voucher.pointsCost == 0) "Dùng ngay" else "${voucher.pointsCost} pts", fontSize = 11.sp, fontWeight = FontWeight.Black)
                    }
                }
            }
        }
    }
}

@Composable
private fun CustomerProfileTab(state: StoreUiState, viewModel: StoreViewModel) {
    var showAddAddrDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (state.currentUser == null) {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(22.dp))
            ) {
                Column(modifier = Modifier.padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(Icons.Default.Person, null, tint = BrandRed, modifier = Modifier.size(44.dp))
                    Text("Bạn chưa đăng nhập", fontWeight = FontWeight.Black, fontSize = 17.sp)
                    Text("Đăng nhập bằng SĐT OTP hoặc Google để tích điểm 5% và nhận ưu đãi 5.000đ.", fontSize = 12.sp, color = StoneMuted)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(
                            onClick = { viewModel.openAuthScreen(false) },
                            colors = ButtonDefaults.buttonColors(containerColor = InkDark),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(Icons.Default.Login, null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Đăng nhập")
                        }
                        Button(
                            onClick = { viewModel.openAuthScreen(true) },
                            colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text("Đăng ký")
                        }
                    }
                }
            }
        } else {
            val user = state.currentUser
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, WarmBorder, RoundedCornerShape(22.dp))
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        AsyncImage(
                            model = user.avatarUrl,
                            contentDescription = user.name,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(54.dp)
                                .clip(CircleShape)
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(user.name, fontWeight = FontWeight.Black, fontSize = 16.sp, color = InkDark)
                            Text(user.email, fontSize = 12.sp, color = StoneMuted)
                            Text("Public ID: ${user.publicId}", fontFamily = FontFamily.Monospace, fontSize = 10.sp, color = StoneMuted)
                        }
                        IconButton(onClick = { viewModel.logout() }) {
                            Icon(Icons.Default.Logout, contentDescription = "Logout", tint = BrandRed)
                        }
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(AmberSoftBg)
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.AutoAwesome, null, tint = AccentAmber)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Ví Điểm Thành Viên", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        }
                        Text("${FormatUtils.formatNumber(user.points)} pts", fontWeight = FontWeight.Black, fontSize = 15.sp, color = Color(0xFFB45309))
                    }
                }
            }

            // Saved Addresses Section
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Sổ địa chỉ giao hàng (${state.addresses.size})", fontWeight = FontWeight.Black, fontSize = 15.sp)
                TextButton(onClick = { showAddAddrDialog = true }) {
                    Text("+ Thêm địa chỉ", color = BrandRed, fontWeight = FontWeight.Bold)
                }
            }
            state.addresses.forEach { addr ->
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, if (addr.isDefault) BrandRed else WarmBorder, RoundedCornerShape(16.dp))
                ) {
                    Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(if (addr.label == "HOME") Icons.Default.Home else Icons.Default.LocationOn, null, tint = BrandRed)
                        Spacer(modifier = Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("${addr.recipientName} • ${addr.phoneNumber}", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text("${addr.addressLine}, ${addr.district.orEmpty()}, ${addr.city.orEmpty()}", fontSize = 11.sp, color = StoneMuted)
                        }
                    }
                }
            }
        }
    }

    if (showAddAddrDialog) {
        var rName by remember { mutableStateOf("") }
        var rPhone by remember { mutableStateOf("") }
        var rLine by remember { mutableStateOf("") }
        var rDist by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showAddAddrDialog = false },
            title = { Text("Thêm địa chỉ mới", fontWeight = FontWeight.Black) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = rName, onValueChange = { rName = it }, label = { Text("Người nhận") })
                    OutlinedTextField(value = rPhone, onValueChange = { rPhone = it }, label = { Text("Số điện thoại") })
                    OutlinedTextField(value = rLine, onValueChange = { rLine = it }, label = { Text("Số nhà, tên đường") })
                    OutlinedTextField(value = rDist, onValueChange = { rDist = it }, label = { Text("Quận / Huyện") })
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (rName.isNotBlank() && rLine.isNotBlank()) {
                            viewModel.addAddress(rName, rPhone, rLine, rDist, "TP. Hồ Chí Minh", "HOME")
                            showAddAddrDialog = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = BrandRed)
                ) { Text("Lưu") }
            },
            dismissButton = {
                TextButton(onClick = { showAddAddrDialog = false }) { Text("Hủy") }
            }
        )
    }
}
