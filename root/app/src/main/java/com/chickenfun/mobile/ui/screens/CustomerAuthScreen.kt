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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.chickenfun.mobile.data.mock.MockRepository
import com.chickenfun.mobile.data.model.LanguageCode
import com.chickenfun.mobile.data.model.User
import com.chickenfun.mobile.ui.components.ChickenFunLogoBadge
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
import com.chickenfun.mobile.util.FormatUtils
import kotlinx.coroutines.launch

@Composable
fun CustomerAuthScreen(
    initialRegister: Boolean,
    language: LanguageCode,
    onClose: () -> Unit,
    onSendOtp: suspend (phone: String, name: String?, type: String) -> Result<String?>,
    onVerifyOtp: suspend (phone: String, otp: String, name: String?, type: String) -> Result<User>,
    onGoogleAuth: suspend (email: String, name: String?, avatarUrl: String?, mode: String) -> Result<User>
) {
    val strings = AppStrings.forLang(language)
    val scope = rememberCoroutineScope()

    var isRegisterMode by remember(initialRegister) { mutableStateOf(initialRegister) }
    var activeMethod by remember { mutableStateOf("phone") } // phone | google
    var phoneStepOtp by remember { mutableStateOf(false) }

    var phone by remember { mutableStateOf("") }
    var otp by remember { mutableStateOf("") }
    var debugOtp by remember { mutableStateOf<String?>(null) }
    var fullName by remember { mutableStateOf("") }
    var googleEmail by remember { mutableStateOf("") }
    var googleName by remember { mutableStateOf("") }

    var isLoading by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    val authModeCode = if (isRegisterMode) "REGISTER" else "LOGIN"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBg)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Top Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                ChickenFunLogoBadge(sizeDp = 36)
                Spacer(modifier = Modifier.width(8.dp))
                Text("CHICKENFUN", fontWeight = FontWeight.Black, fontSize = 18.sp, color = InkDark)
            }
            IconButton(onClick = onClose) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = InkDark)
            }
        }

        Surface(
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            shadowElevation = 6.dp,
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, WarmBorder, RoundedCornerShape(28.dp))
        ) {
            Column {
                // Promo Header matching AuthPage left column
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Brush.linearGradient(listOf(CreamBg, RedSoftBg, AmberSoftBg)))
                        .padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = if (isRegisterMode) "Gia nhập ChickenFun • Tặng ngay 5.000đ" else "Chào mừng bạn trở lại",
                        color = BrandRed,
                        fontWeight = FontWeight.Black,
                        fontSize = 18.sp
                    )
                    Text(
                        text = "Tích điểm 5%, đổi voucher giảm sâu & theo dõi đơn giao nóng.",
                        fontSize = 12.sp,
                        color = StoneMuted
                    )
                }

                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    // Login vs Register Switcher
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (!isRegisterMode) InkDark else CreamBg)
                                .clickable {
                                    isRegisterMode = false
                                    phoneStepOtp = false
                                    errorMsg = null
                                }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                strings.signIn,
                                color = if (!isRegisterMode) Color.White else StoneMuted,
                                fontWeight = FontWeight.Black,
                                fontSize = 13.sp
                            )
                        }
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isRegisterMode) BrandRed else CreamBg)
                                .clickable {
                                    isRegisterMode = true
                                    phoneStepOtp = false
                                    errorMsg = null
                                }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    Icons.Default.CardGiftcard,
                                    contentDescription = null,
                                    tint = if (isRegisterMode) Color.White else StoneMuted,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    strings.registerNew,
                                    color = if (isRegisterMode) Color.White else StoneMuted,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 13.sp
                                )
                            }
                        }
                    }

                    // Phone OTP vs Google Account Tabs
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFFF5F5F4))
                            .padding(4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        listOf("phone" to strings.phoneOtpTab, "google" to strings.googleTab).forEach { (key, label) ->
                            val selected = activeMethod == key
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (selected) Color.White else Color.Transparent)
                                    .clickable { activeMethod = key; errorMsg = null }
                                    .padding(vertical = 8.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = label,
                                    color = if (selected) BrandRed else StoneMuted,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 12.sp
                                )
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

                    // PHONE OTP METHOD
                    if (activeMethod == "phone") {
                        if (!phoneStepOtp) {
                            if (isRegisterMode) {
                                OutlinedTextField(
                                    value = fullName,
                                    onValueChange = { fullName = it; errorMsg = null },
                                    label = { Text("Họ và tên *", fontSize = 12.sp) },
                                    leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                            OutlinedTextField(
                                value = phone,
                                onValueChange = { phone = it; errorMsg = null },
                                label = { Text("Số điện thoại (+84) *", fontSize = 12.sp) },
                                placeholder = { Text("0912345678") },
                                leadingIcon = { Icon(Icons.Default.Phone, contentDescription = null) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            )
                            Button(
                                onClick = {
                                    if (!FormatUtils.isValidVietnamesePhone(phone)) {
                                        errorMsg = "Số điện thoại Việt Nam phải gồm 10 chữ số (03, 05, 07, 08, 09)"
                                        return@Button
                                    }
                                    if (isRegisterMode && fullName.isBlank()) {
                                        errorMsg = "Vui lòng nhập Họ và tên để đăng ký"
                                        return@Button
                                    }
                                    isLoading = true
                                    errorMsg = null
                                    scope.launch {
                                        val res = onSendOtp(phone, fullName.ifBlank { null }, authModeCode)
                                        isLoading = false
                                        res.onSuccess { code ->
                                            debugOtp = code
                                            phoneStepOtp = true
                                        }.onFailure { err ->
                                            errorMsg = err.message ?: "Không thể gửi OTP"
                                        }
                                    }
                                },
                                enabled = !isLoading,
                                colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(46.dp)
                            ) {
                                if (isLoading) {
                                    CircularProgressIndicator(color = Color.White, modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                                } else {
                                    Text(strings.sendOtpBtn, fontWeight = FontWeight.Black)
                                }
                            }

                            HorizontalDivider(color = WarmBorder)
                            OutlinedButton(
                                onClick = { activeMethod = "google"; errorMsg = null },
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Icon(Icons.Default.Email, contentDescription = null, tint = BrandRed, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    if (isRegisterMode) strings.googleRegisterBtn else strings.googleLoginBtn,
                                    color = InkDark,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp
                                )
                            }
                        } else {
                            if (!debugOtp.isNullOrBlank()) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(AmberSoftBg)
                                        .padding(10.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text("OTP: $debugOtp", fontWeight = FontWeight.Black, color = BrandRed)
                                    Text(
                                        "Điền nhanh",
                                        fontWeight = FontWeight.Bold,
                                        color = InkDark,
                                        fontSize = 12.sp,
                                        modifier = Modifier.clickable { otp = debugOtp!! }
                                    )
                                }
                            }
                            OutlinedTextField(
                                value = otp,
                                onValueChange = { if (it.length <= 6) otp = it.filter(Char::isDigit) },
                                label = { Text("Nhập 6 chữ số OTP") },
                                leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            )
                            Button(
                                onClick = {
                                    isLoading = true
                                    scope.launch {
                                        val res = onVerifyOtp(phone, otp, fullName.ifBlank { null }, authModeCode)
                                        isLoading = false
                                        res.onFailure { err -> errorMsg = err.message ?: "Mã OTP không hợp lệ" }
                                    }
                                },
                                enabled = otp.length == 6 && !isLoading,
                                colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(46.dp)
                            ) {
                                Text(strings.verifyOtpBtn, fontWeight = FontWeight.Black)
                            }
                        }
                    }

                    // GOOGLE REGISTER / LOGIN METHOD
                    if (activeMethod == "google") {
                        if (isRegisterMode) {
                            OutlinedTextField(
                                value = googleName,
                                onValueChange = { googleName = it; errorMsg = null },
                                label = { Text("Họ và tên hiển thị *", fontSize = 12.sp) },
                                leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                        OutlinedTextField(
                            value = googleEmail,
                            onValueChange = { googleEmail = it; errorMsg = null },
                            label = { Text("Email Google (@gmail.com) *", fontSize = 12.sp) },
                            leadingIcon = { Icon(Icons.Default.Email, contentDescription = null) },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.fillMaxWidth()
                        )
                        Button(
                            onClick = {
                                if (!googleEmail.contains("@")) {
                                    errorMsg = "Vui lòng nhập email Google hợp lệ"
                                    return@Button
                                }
                                if (isRegisterMode && googleName.isBlank()) {
                                    errorMsg = "Vui lòng nhập Họ và tên để đăng ký"
                                    return@Button
                                }
                                isLoading = true
                                errorMsg = null
                                scope.launch {
                                    val res = onGoogleAuth(googleEmail.trim(), googleName.ifBlank { null }, null, authModeCode)
                                    isLoading = false
                                    res.onFailure { err -> errorMsg = err.message ?: "Lỗi Google Auth" }
                                }
                            },
                            enabled = !isLoading,
                            colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(46.dp)
                        ) {
                            Text(
                                if (isRegisterMode) strings.googleRegisterBtn else strings.googleLoginBtn,
                                fontWeight = FontWeight.Black,
                                fontSize = 13.sp
                            )
                        }

                        HorizontalDivider(color = WarmBorder)
                        Text(
                            text = "Tài khoản khách mẫu (1 chạm)",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = StoneMuted
                        )
                        MockRepository.customerUsers.forEach { demo ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(CreamBg)
                                    .border(1.dp, WarmBorder, RoundedCornerShape(14.dp))
                                    .clickable {
                                        scope.launch {
                                            val res = onGoogleAuth(demo.email, demo.name, demo.avatarUrl, "GENERAL")
                                            res.onFailure { err -> errorMsg = err.message }
                                        }
                                    }
                                    .padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    AsyncImage(
                                        model = demo.avatarUrl,
                                        contentDescription = demo.name,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(CircleShape)
                                    )
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Column {
                                        Text(demo.name, fontWeight = FontWeight.Bold, fontSize = 12.sp, color = InkDark)
                                        Text(demo.email, fontSize = 10.sp, color = StoneMuted)
                                    }
                                }
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(AmberSoftBg)
                                        .padding(horizontal = 8.dp, vertical = 4.dp)
                                ) {
                                    Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = AccentAmber, modifier = Modifier.size(12.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("${FormatUtils.formatNumber(demo.points)} pts", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color(0xFFB45309))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
