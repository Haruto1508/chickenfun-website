package com.chickenfun.mobile.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material.icons.filled.PointOfSale
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.data.model.LanguageCode
import com.chickenfun.mobile.ui.theme.AccentAmber
import com.chickenfun.mobile.ui.theme.AmberSoftBg
import com.chickenfun.mobile.ui.theme.BlueAccent
import com.chickenfun.mobile.ui.theme.BlueSoftBg
import com.chickenfun.mobile.ui.theme.BrandRed
import com.chickenfun.mobile.ui.theme.CreamBg
import com.chickenfun.mobile.ui.theme.DarkPortalBg
import com.chickenfun.mobile.ui.theme.EmeraldAccent
import com.chickenfun.mobile.ui.theme.EmeraldDark
import com.chickenfun.mobile.ui.theme.EmeraldSoftBg
import com.chickenfun.mobile.ui.theme.InkDark
import com.chickenfun.mobile.ui.theme.RedSoftBg
import com.chickenfun.mobile.ui.theme.StoneMuted
import com.chickenfun.mobile.ui.theme.WarmBorder
import com.chickenfun.mobile.util.AppStrings
import com.chickenfun.mobile.util.NormalizedRole

@Composable
fun ChickenFunLogoBadge(
    bgColor: Color = BrandRed,
    label: String = "CF",
    sizeDp: Int = 36
) {
    Box(
        modifier = Modifier
            .size(sizeDp.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(bgColor),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            color = Color.White,
            fontWeight = FontWeight.Black,
            fontSize = if (label.length > 2) 11.sp else 14.sp
        )
    }
}

@Composable
fun LanguageSelectorPill(
    current: LanguageCode,
    darkTheme: Boolean = false,
    onSelect: (LanguageCode) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    Box {
        Row(
            modifier = Modifier
                .clip(RoundedCornerShape(10.dp))
                .background(if (darkTheme) Color(0xFF27272A) else Color.White)
                .border(1.dp, if (darkTheme) Color(0xFF3F3F46) else WarmBorder, RoundedCornerShape(10.dp))
                .clickable { expanded = true }
                .padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Default.Language,
                contentDescription = null,
                tint = if (darkTheme) Color.LightGray else BrandRed,
                modifier = Modifier.size(14.dp)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = current.code.uppercase(),
                color = if (darkTheme) Color.White else InkDark,
                fontWeight = FontWeight.Bold,
                fontSize = 11.sp
            )
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            LanguageCode.entries.forEach { lang ->
                DropdownMenuItem(
                    text = {
                        Text(
                            text = lang.label,
                            fontWeight = if (lang == current) FontWeight.Bold else FontWeight.Normal,
                            color = if (lang == current) BrandRed else InkDark
                        )
                    },
                    onClick = {
                        onSelect(lang)
                        expanded = false
                    }
                )
            }
        }
    }
}

@Composable
fun StatusPillBadge(text: String, status: String) {
    val (bg, fg) = when (status.uppercase()) {
        "COMPLETED", "PAID", "ADMIN" -> EmeraldSoftBg to EmeraldDark
        "PREPARING", "PENDING", "SELLER" -> AmberSoftBg to Color(0xFF92400E)
        "READY", "DELIVERING", "ACCOUNTANT" -> BlueSoftBg to BlueAccent
        "CANCELLED", "FAILED" -> RedSoftBg to BrandRed
        else -> CreamBg to StoneMuted
    }
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .background(bg)
            .padding(horizontal = 8.dp, vertical = 3.dp)
    ) {
        Text(
            text = text,
            color = fg,
            fontWeight = FontWeight.Bold,
            fontSize = 10.sp
        )
    }
}

@Composable
fun StaffPortalTopHeader(
    badgeText: String,
    badgeColor: Color,
    title: String,
    subtitle: String,
    language: LanguageCode,
    isMock: Boolean,
    onToggleMock: () -> Unit,
    onSelectLang: (LanguageCode) -> Unit,
    onLogout: () -> Unit,
    extraActionLabel: String? = null,
    onExtraAction: (() -> Unit)? = null
) {
    val strings = AppStrings.forLang(language)
    Surface(color = DarkPortalBg, shadowElevation = 4.dp) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.weight(1f)
            ) {
                ChickenFunLogoBadge(bgColor = badgeColor, label = badgeText, sizeDp = 36)
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(
                        text = title,
                        color = Color.White,
                        fontWeight = FontWeight.Black,
                        fontSize = 14.sp
                    )
                    Text(
                        text = subtitle,
                        color = Color(0xFFA1A1AA),
                        fontSize = 11.sp
                    )
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                if (extraActionLabel != null && onExtraAction != null) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(BrandRed)
                            .clickable { onExtraAction() }
                            .padding(horizontal = 10.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = extraActionLabel,
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp
                        )
                    }
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (isMock) Color(0xFF451A03) else Color(0xFF064E3B))
                        .clickable { onToggleMock() }
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = if (isMock) "MOCK" else "API",
                        color = if (isMock) Color(0xFFFCD34D) else Color(0xFF6EE7B7),
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp
                    )
                }
                LanguageSelectorPill(current = language, darkTheme = true, onSelect = onSelectLang)
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFF27272A))
                        .clickable { onLogout() }
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Logout,
                        contentDescription = strings.logoutBtn,
                        tint = Color(0xFFF87171),
                        modifier = Modifier.size(16.dp)
                    )
                }
            }
        }
    }
}

@Composable
fun CustomerBlockedScreen(
    role: NormalizedRole,
    language: LanguageCode,
    onReturnOwnPortal: () -> Unit,
    onLogoutToGuest: () -> Unit
) {
    val strings = AppStrings.forLang(language)
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(CreamBg)
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color.White,
            shadowElevation = 8.dp,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(24.dp))
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(56.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(RedSoftBg),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Lock, contentDescription = null, tint = BrandRed, modifier = Modifier.size(28.dp))
                }
                Text(
                    text = strings.customerBlockedTitle,
                    fontWeight = FontWeight.Black,
                    fontSize = 18.sp,
                    textAlign = TextAlign.Center,
                    color = InkDark
                )
                Text(
                    text = "${strings.customerBlockedDesc} (${role.name})",
                    fontSize = 13.sp,
                    textAlign = TextAlign.Center,
                    color = StoneMuted
                )
                Button(
                    onClick = onReturnOwnPortal,
                    colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(strings.returnOwnPortal, fontWeight = FontWeight.Bold)
                }
                OutlinedButton(
                    onClick = onLogoutToGuest,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(strings.logoutToGuest, color = InkDark, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun PortalRouteSwitcherDialog(
    currentRole: AppRole,
    language: LanguageCode,
    onSelectPortal: (AppRole) -> Unit,
    onDismiss: () -> Unit
) {
    val strings = AppStrings.forLang(language)
    val options = listOf(
        Triple(AppRole.CUSTOMER, "Trang Khách Hàng (/)", Icons.Default.Storefront to BrandRed),
        Triple(AppRole.SELLER, "Lễ Tân / Thu Ngân POS (/pos)", Icons.Default.PointOfSale to AccentAmber),
        Triple(AppRole.ACCOUNTANT, "Kế Toán & Tài Chính (/accountant)", Icons.Default.AccountBalanceWallet to EmeraldAccent),
        Triple(AppRole.ADMIN, "Quản Trị Admin (/admin)", Icons.Default.AdminPanelSettings to BrandRed)
    )

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(strings.portalSwitcherTitle, fontWeight = FontWeight.Black, fontSize = 17.sp)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Các phân hệ nội bộ yêu cầu đăng nhập tài khoản đúng quyền (Admin, Lễ tân POS, Kế toán).",
                    fontSize = 12.sp,
                    color = StoneMuted
                )
                Spacer(modifier = Modifier.height(4.dp))
                options.forEach { (role, label, iconPair) ->
                    val selected = role == currentRole
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (selected) RedSoftBg else CreamBg)
                            .border(1.dp, if (selected) BrandRed else WarmBorder, RoundedCornerShape(14.dp))
                            .clickable { onSelectPortal(role) }
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(iconPair.first, contentDescription = null, tint = iconPair.second, modifier = Modifier.size(20.dp))
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(label, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = InkDark)
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text("Đóng", color = StoneMuted, fontWeight = FontWeight.Bold)
            }
        }
    )
}
