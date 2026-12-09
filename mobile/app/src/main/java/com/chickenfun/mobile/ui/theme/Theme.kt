package com.chickenfun.mobile.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

private val ChickenFunColorScheme = lightColorScheme(
    primary = BrandRed,
    onPrimary = Color.White,
    primaryContainer = RedSoftBg,
    onPrimaryContainer = BrandRedDark,
    secondary = AccentAmber,
    onSecondary = InkDark,
    secondaryContainer = AmberSoftBg,
    onSecondaryContainer = InkDark,
    tertiary = EmeraldAccent,
    onTertiary = Color.White,
    background = CreamBg,
    onBackground = InkDark,
    surface = CardWhite,
    onSurface = InkDark,
    surfaceVariant = CreamBg,
    onSurfaceVariant = StoneMuted,
    outline = WarmBorder,
    error = BrandRed,
    onError = Color.White
)

private val ChickenFunTypography = Typography(
    headlineLarge = TextStyle(
        fontWeight = FontWeight.Black,
        fontSize = 26.sp,
        lineHeight = 32.sp,
        color = InkDark
    ),
    headlineMedium = TextStyle(
        fontWeight = FontWeight.ExtraBold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
        color = InkDark
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        lineHeight = 20.sp,
        color = InkDark
    ),
    bodyMedium = TextStyle(
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 18.sp,
        color = InkDark
    ),
    labelMedium = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 11.sp,
        lineHeight = 14.sp
    )
)

@Composable
fun ChickenFunTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = ChickenFunColorScheme,
        typography = ChickenFunTypography,
        content = content
    )
}
