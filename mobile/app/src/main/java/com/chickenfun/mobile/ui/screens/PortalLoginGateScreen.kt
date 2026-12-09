package com.chickenfun.mobile.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material.icons.filled.PointOfSale
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.data.model.LanguageCode
import com.chickenfun.mobile.data.model.User
import com.chickenfun.mobile.ui.components.ChickenFunLogoBadge
import com.chickenfun.mobile.ui.components.LanguageSelectorPill
import com.chickenfun.mobile.ui.theme.AccentAmber
import com.chickenfun.mobile.ui.theme.AmberSoftBg
import com.chickenfun.mobile.ui.theme.BrandRed
import com.chickenfun.mobile.ui.theme.CreamBg
import com.chickenfun.mobile.ui.theme.EmeraldAccent
import com.chickenfun.mobile.ui.theme.InkDark
import com.chickenfun.mobile.ui.theme.RedSoftBg
import com.chickenfun.mobile.ui.theme.StoneMuted
import com.chickenfun.mobile.ui.theme.WarmBorder
import com.chickenfun.mobile.util.AppStrings
import com.chickenfun.mobile.util.RbacUtils
import kotlinx.coroutines.launch

@Composable
fun PortalLoginGateScreen(
    requiredPortal: AppRole,
    currentUser: User?,
    language: LanguageCode,
    onSelectLanguage: (LanguageCode) -> Unit,
    onSwitchPortalClick: () -> Unit,
    onLoginStaff: suspend (email: String, password: String, requiredRole: String) -> Result<User>,
    onLogout: () -> Unit
) {
    val strings = AppStrings.forLang(language)
    val scope = rememberCoroutineScope()

    val portalMeta = when (requiredPortal) {
        AppRole.ADMIN -> listOf(
            strings.adminTitle,
            "ADMINISTRATION CONTROL",
            "admin@chickenfun.vn",
            "Admin@123",
            "ADMIN"
        ) to Icons.Default.AdminPanelSettings
        AppRole.SELLER -> listOf(
            strings.posTitle,
            "RECEPTION & POS DESK",
            "seller@chickenfun.vn",
            "Seller@123",
            "SELLER"
        ) to Icons.Default.PointOfSale
        else -> listOf(
            strings.accountantTitle,
            "FINANCE & ACCOUNTING",
            "accountant@chickenfun.vn",
            "Accountant@123",
            "ACCOUNTANT"
        ) to Icons.Default.AccountBalanceWallet
    }.let { (texts, ic) ->
        PortalMeta(texts[0], texts[1], texts[2], texts[3], texts[4], ic)
    }

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var isSubmitting by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBg)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Top Header Row matching Web AuthPage & PortalLoginGate
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.clickable { onSwitchPortalClick() }
            ) {
                ChickenFunLogoBadge(bgColor = BrandRed, label = "CF", sizeDp = 40)
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(
                        text = "CHICKENFUN",
                        fontWeight = FontWeight.Black,
                        fontSize = 18.sp,
                        color = InkDark
                    )
                    Text(
                        text = portalMeta.tagline,
                        fontWeight = FontWeight.Bold,
                        fontSize = 9.sp,
                        color = StoneMuted
                    )
                }
            }
            LanguageSelectorPill(current = language, onSelect = onSelectLanguage)
        }

        // Main Auth Card matching AuthPage style
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            shadowElevation = 6.dp,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(28.dp))
        ) {
            Column {
                // Top Brand Section (mimics left column gradient in Web AuthPage)
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.linearGradient(
                                listOf(CreamBg, RedSoftBg, AmberSoftBg)
                            )
                        )
                        .padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .background(RedSoftBg)
                            .border(1.dp, BrandRed.copy(alpha = 0.25f), RoundedCornerShape(50))
                            .padding(horizontal = 10.dp, vertical = 4.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(portalMeta.icon, contentDescription = null, tint = BrandRed, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = portalMeta.requiredRoleCode,
                                color = BrandRed,
                                fontWeight = FontWeight.Black,
                                fontSize = 11.sp
                            )
                        }
                    }

                    Text(
                        text = portalMeta.title,
                        fontWeight = FontWeight.Black,
                        fontSize = 22.sp,
                        color = InkDark
                    )
                    Text(
                        text = strings.portalGateSubtitle,
                        fontSize = 13.sp,
                        color = StoneMuted
                    )
                }

                // Form Section matching Web AuthPage
                Column(
                    modifier = Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    // Wrong-Role Logged In Notice
                    if (currentUser != null) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(AmberSoftBg)
                                .border(1.dp, AccentAmber.copy(alpha = 0.4f), RoundedCornerShape(16.dp))
                                .padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = strings.wrongRoleTitle,
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp,
                                color = Color(0xFF78350F)
                            )
                            Text(
                                text = "${currentUser.email} (${RbacUtils.normalizeRole(currentUser.role).name}) ≠ ${portalMeta.requiredRoleCode}",
                                fontSize = 11.sp,
                                color = Color(0xFF92400E)
                            )
                            OutlinedButton(
                                onClick = onLogout,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Icon(Icons.Default.Logout, contentDescription = null, tint = InkDark, modifier = Modifier.size(15.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(strings.logoutBtn, color = InkDark, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            }
                        }
                    }

                    if (!errorMsg.isNullOrBlank()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(RedSoftBg)
                                .border(1.dp, BrandRed.copy(alpha = 0.35f), RoundedCornerShape(14.dp))
                                .padding(12.dp)
                        ) {
                            Text(errorMsg!!, color = BrandRed, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it; errorMsg = null },
                        label = { Text(strings.emailLabel, fontSize = 12.sp) },
                        leadingIcon = { Icon(Icons.Default.Email, contentDescription = null, tint = StoneMuted) },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    )

                    OutlinedTextField(
                        value = password,
                        onValueChange = { password = it; errorMsg = null },
                        label = { Text(strings.passwordLabel, fontSize = 12.sp) },
                        leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null, tint = StoneMuted) },
                        trailingIcon = {
                            IconButton(onClick = { showPassword = !showPassword }) {
                                Icon(
                                    if (showPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                    contentDescription = null,
                                    tint = StoneMuted
                                )
                            }
                        },
                        visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    )

                    Button(
                        onClick = {
                            if (email.isBlank() || password.isBlank()) {
                                errorMsg = "Vui lòng nhập đầy đủ email và mật khẩu"
                                return@Button
                            }
                            isSubmitting = true
                            errorMsg = null
                            scope.launch {
                                val res = onLoginStaff(email.trim(), password, portalMeta.requiredRoleCode)
                                isSubmitting = false
                                res.onFailure { err -> errorMsg = err.message ?: "Đăng nhập thất bại" }
                            }
                        },
                        enabled = !isSubmitting,
                        colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                    ) {
                        if (isSubmitting) {
                            CircularProgressIndicator(color = Color.White, modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                        } else {
                            Text(strings.signInPortalBtn, fontWeight = FontWeight.Black, fontSize = 14.sp)
                        }
                    }

                    // Demo Account Quick-Fill
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(AmberSoftBg)
                            .border(1.dp, AccentAmber.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = AccentAmber, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("DEMO ${portalMeta.requiredRoleCode}", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF78350F))
                            }
                            Text(
                                text = strings.fillDemo,
                                color = BrandRed,
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp,
                                modifier = Modifier.clickable {
                                    email = portalMeta.demoEmail
                                    password = portalMeta.demoPass
                                    errorMsg = null
                                }
                            )
                        }
                        Text("Email: ${portalMeta.demoEmail}", fontFamily = FontFamily.Monospace, fontSize = 11.sp, color = InkDark)
                        Text("Pass: ${portalMeta.demoPass}", fontFamily = FontFamily.Monospace, fontSize = 11.sp, color = InkDark)
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.Security, contentDescription = null, tint = EmeraldAccent, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("RBAC Isolation • BCrypt Secured", fontSize = 11.sp, color = StoneMuted)
                    }
                }
            }
        }
    }
}

private data class PortalMeta(
    val title: String,
    val tagline: String,
    val demoEmail: String,
    val demoPass: String,
    val requiredRoleCode: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector
)
