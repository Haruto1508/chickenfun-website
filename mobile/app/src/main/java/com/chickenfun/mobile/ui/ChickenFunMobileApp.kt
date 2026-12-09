package com.chickenfun.mobile.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.chickenfun.mobile.data.model.AppRole
import com.chickenfun.mobile.ui.components.CustomerBlockedScreen
import com.chickenfun.mobile.ui.components.PortalRouteSwitcherDialog
import com.chickenfun.mobile.ui.screens.AccountantPortalScreen
import com.chickenfun.mobile.ui.screens.AdminPortalScreen
import com.chickenfun.mobile.ui.screens.CustomerAuthScreen
import com.chickenfun.mobile.ui.screens.CustomerPortalScreen
import com.chickenfun.mobile.ui.screens.PortalLoginGateScreen
import com.chickenfun.mobile.ui.screens.PosTerminalScreen
import com.chickenfun.mobile.ui.theme.BrandRed
import com.chickenfun.mobile.ui.theme.ChickenFunTheme
import com.chickenfun.mobile.ui.theme.CreamBg
import com.chickenfun.mobile.ui.theme.InkDark
import com.chickenfun.mobile.ui.viewmodel.StoreViewModel
import com.chickenfun.mobile.util.NormalizedRole
import com.chickenfun.mobile.util.RbacUtils

@Composable
fun ChickenFunMobileApp(storeViewModel: StoreViewModel = viewModel()) {
    val state by storeViewModel.uiState.collectAsState()

    ChickenFunTheme {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(CreamBg)
        ) {
            when {
                // Full-screen Customer Login / Register Overlay
                state.portalRole == AppRole.CUSTOMER && state.isAuthScreenOpen -> {
                    CustomerAuthScreen(
                        initialRegister = state.authInitialRegister,
                        language = state.language,
                        onClose = { storeViewModel.closeAuthScreen() },
                        onSendOtp = { phone, name, type -> storeViewModel.sendOtp(phone, name, type) },
                        onVerifyOtp = { phone, otp, name, type -> storeViewModel.verifyOtp(phone, otp, name, type) },
                        onGoogleAuth = { email, name, avatar, mode ->
                            storeViewModel.loginWithGoogle(email, name, avatar, mode)
                        }
                    )
                }

                // Standalone POS Portal (/pos) -> Requires SELLER account
                state.portalRole == AppRole.SELLER -> {
                    if (!RbacUtils.canRoleAccessPortal(state.currentUser?.role, AppRole.SELLER, state.currentUser != null)) {
                        PortalLoginGateScreen(
                            requiredPortal = AppRole.SELLER,
                            currentUser = state.currentUser,
                            language = state.language,
                            onSelectLanguage = { storeViewModel.setLanguage(it) },
                            onSwitchPortalClick = { storeViewModel.setPortalSwitcherOpen(true) },
                            onLoginStaff = { e, p, r -> storeViewModel.loginStaff(e, p, r) },
                            onLogout = { storeViewModel.logout() }
                        )
                    } else {
                        PosTerminalScreen(state = state, viewModel = storeViewModel)
                    }
                }

                // Standalone Admin Portal (/admin) -> Requires ADMIN account
                state.portalRole == AppRole.ADMIN -> {
                    if (!RbacUtils.canRoleAccessPortal(state.currentUser?.role, AppRole.ADMIN, state.currentUser != null)) {
                        PortalLoginGateScreen(
                            requiredPortal = AppRole.ADMIN,
                            currentUser = state.currentUser,
                            language = state.language,
                            onSelectLanguage = { storeViewModel.setLanguage(it) },
                            onSwitchPortalClick = { storeViewModel.setPortalSwitcherOpen(true) },
                            onLoginStaff = { e, p, r -> storeViewModel.loginStaff(e, p, r) },
                            onLogout = { storeViewModel.logout() }
                        )
                    } else {
                        AdminPortalScreen(state = state, viewModel = storeViewModel)
                    }
                }

                // Standalone Accountant Portal (/accountant) -> Requires ACCOUNTANT account
                state.portalRole == AppRole.ACCOUNTANT -> {
                    if (!RbacUtils.canRoleAccessPortal(state.currentUser?.role, AppRole.ACCOUNTANT, state.currentUser != null)) {
                        PortalLoginGateScreen(
                            requiredPortal = AppRole.ACCOUNTANT,
                            currentUser = state.currentUser,
                            language = state.language,
                            onSelectLanguage = { storeViewModel.setLanguage(it) },
                            onSwitchPortalClick = { storeViewModel.setPortalSwitcherOpen(true) },
                            onLoginStaff = { e, p, r -> storeViewModel.loginStaff(e, p, r) },
                            onLogout = { storeViewModel.logout() }
                        )
                    } else {
                        AccountantPortalScreen(state = state, viewModel = storeViewModel)
                    }
                }

                // Customer Portal (/) -> Only Guests, CUSTOMER, and ADMIN allowed
                else -> {
                    val user = state.currentUser
                    if (!RbacUtils.canRoleAccessPortal(user?.role, AppRole.CUSTOMER, user != null)) {
                        val normRole = RbacUtils.normalizeRole(user?.role)
                        val ownPortal = if (normRole == NormalizedRole.ACCOUNTANT) AppRole.ACCOUNTANT else AppRole.SELLER
                        CustomerBlockedScreen(
                            role = normRole,
                            language = state.language,
                            onReturnOwnPortal = { storeViewModel.switchPortalRole(ownPortal) },
                            onLogoutToGuest = { storeViewModel.logout() }
                        )
                    } else {
                        CustomerPortalScreen(state = state, viewModel = storeViewModel)
                    }
                }
            }

            // Toast Notification Banner
            if (!state.toastMessage.isNullOrBlank()) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (state.toastIsError) BrandRed else InkDark,
                    shadowElevation = 8.dp,
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(horizontal = 16.dp, vertical = 72.dp)
                        .fillMaxWidth()
                        .clickable { storeViewModel.clearToast() }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = state.toastMessage!!,
                            color = Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.weight(1f)
                        )
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(Color.White.copy(alpha = 0.15f))
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text("OK", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Black)
                        }
                    }
                }
            }

            if (state.isPortalSwitcherOpen) {
                PortalRouteSwitcherDialog(
                    currentRole = state.portalRole,
                    language = state.language,
                    onSelectPortal = { storeViewModel.switchPortalRole(it) },
                    onDismiss = { storeViewModel.setPortalSwitcherOpen(false) }
                )
            }
        }
    }
}
