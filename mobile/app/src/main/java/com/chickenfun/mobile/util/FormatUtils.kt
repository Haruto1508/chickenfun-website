package com.chickenfun.mobile.util

import com.chickenfun.mobile.data.model.SepayConfig
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.Locale
import kotlin.math.roundToLong

object FormatUtils {
    private val vndFormat = DecimalFormat(
        "#,##0",
        DecimalFormatSymbols(Locale("vi", "VN")).apply {
            groupingSeparator = '.'
        }
    )

    fun formatVnd(amount: Double, unit: String = "đ"): String {
        val rounded = amount.roundToLong()
        return "${vndFormat.format(rounded)} $unit"
    }

    fun formatNumber(value: Number): String = vndFormat.format(value.toLong())

    fun buildSepayQrUrl(config: SepayConfig, amount: Double, paymentCode: String): String {
        val base = config.qrBaseUrl.ifBlank { "https://qr.sepay.vn/img" }
        val acc = URLEncoder.encode(config.accountNumber, StandardCharsets.UTF_8.name())
        val bank = URLEncoder.encode(config.bankCode, StandardCharsets.UTF_8.name())
        val amt = amount.roundToLong().coerceAtLeast(0L)
        val des = URLEncoder.encode(paymentCode, StandardCharsets.UTF_8.name())
        return "$base?acc=$acc&bank=$bank&amount=$amt&des=$des&template=compact"
    }

    fun normalizeVietnamesePhone(raw: String): String {
        val digitsPlus = raw.replace(Regex("[^0-9+]"), "")
        return when {
            digitsPlus.startsWith("+84") -> "0" + digitsPlus.removePrefix("+84")
            digitsPlus.startsWith("84") && digitsPlus.length >= 10 -> "0" + digitsPlus.removePrefix("84")
            else -> digitsPlus.replace("+", "")
        }
    }

    fun isValidVietnamesePhone(raw: String): Boolean {
        val clean = normalizeVietnamesePhone(raw)
        return Regex("^0[35789][0-9]{8}$").matches(clean)
    }
}
