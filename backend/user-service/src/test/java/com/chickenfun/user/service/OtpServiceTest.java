package com.chickenfun.user.service;

import com.chickenfun.user.dto.SendOtpRequestDto;
import com.chickenfun.user.dto.SendOtpResponseDto;
import com.chickenfun.user.dto.VerifyOtpRequestDto;
import com.chickenfun.user.exception.AppException;
import com.chickenfun.user.exception.ErrorCode;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OtpServiceTest {

    private OtpService otpService;

    @BeforeEach
    void setUp() {
        otpService = new OtpService();
    }

    @Test
    @DisplayName("1. Chuẩn hóa số điện thoại Việt Nam hợp lệ")
    void testNormalizePhone_Valid() {
        assertEquals("0912345678", otpService.normalizePhone("0912345678"));
        assertEquals("0912345678", otpService.normalizePhone("+84912345678"));
        assertEquals("0912345678", otpService.normalizePhone("84912345678"));
        assertEquals("0388123456", otpService.normalizePhone("0388123456"));
        assertEquals("0777123456", otpService.normalizePhone("0777123456"));
        assertEquals("0888123456", otpService.normalizePhone("0888123456"));
    }

    @Test
    @DisplayName("2. Bắt lỗi khi số điện thoại rỗng hoặc sai định dạng")
    void testNormalizePhone_Invalid() {
        assertThrows(AppException.class, () -> otpService.normalizePhone(null));
        assertThrows(AppException.class, () -> otpService.normalizePhone("   "));
        assertThrows(AppException.class, () -> otpService.normalizePhone("0123456"));
        assertThrows(AppException.class, () -> otpService.normalizePhone("0234567890")); // đầu 02 là bàn
        assertThrows(AppException.class, () -> otpService.normalizePhone("abc"));
    }

    @Test
    @DisplayName("3. Gửi OTP thành công và có mã debugOtp 6 số")
    void testSendOtp_Success() {
        SendOtpRequestDto request = SendOtpRequestDto.builder()
                .phone("0912345678")
                .name("Nguyen Van An")
                .build();

        SendOtpResponseDto response = otpService.sendOtp(request);

        assertNotNull(response);
        assertEquals("0912345678", response.getPhone());
        assertEquals(60, response.getCooldownSeconds());
        assertNotNull(response.getDebugOtp());
        assertEquals(6, response.getDebugOtp().length());
    }

    @Test
    @DisplayName("4. Anti-spam: Chặn gửi lại OTP khi chưa hết cooldown 60s")
    void testSendOtp_RateLimited() {
        SendOtpRequestDto request = SendOtpRequestDto.builder()
                .phone("0912345678")
                .build();

        otpService.sendOtp(request);

        // Gọi ngay lần 2 khi chưa hết 60s
        AppException ex = assertThrows(AppException.class, () -> otpService.sendOtp(request));
        assertEquals(ErrorCode.OTP_RATE_LIMITED, ex.getErrorCode());
    }

    @Test
    @DisplayName("5. Xác thực OTP đúng thành công và hủy session tránh replay")
    void testVerifyOtp_Success() {
        SendOtpRequestDto sendReq = SendOtpRequestDto.builder()
                .phone("0912345678")
                .build();
        SendOtpResponseDto sendRes = otpService.sendOtp(sendReq);
        String correctOtp = sendRes.getDebugOtp();

        VerifyOtpRequestDto verifyReq = VerifyOtpRequestDto.builder()
                .phone("0912345678")
                .otp(correctOtp)
                .build();

        String validatedPhone = otpService.verifyOtp(verifyReq);
        assertEquals("0912345678", validatedPhone);

        // Xác thực lại lần 2 bằng mã cũ phải báo lỗi vì đã bị hủy (single-use)
        assertThrows(AppException.class, () -> otpService.verifyOtp(verifyReq));
    }

    @Test
    @DisplayName("6. Giảm số lần thử khi nhập sai và khóa khi sai quá 5 lần")
    void testVerifyOtp_MaxAttempts() {
        SendOtpRequestDto sendReq = SendOtpRequestDto.builder()
                .phone("0912345678")
                .build();
        otpService.sendOtp(sendReq);

        VerifyOtpRequestDto wrongReq = VerifyOtpRequestDto.builder()
                .phone("0912345678")
                .otp("000000")
                .build();

        // 4 lần đầu nhập sai -> OTP_INCORRECT
        for (int i = 0; i < 4; i++) {
            AppException ex = assertThrows(AppException.class, () -> otpService.verifyOtp(wrongReq));
            assertEquals(ErrorCode.OTP_INCORRECT, ex.getErrorCode());
        }

        // Lần thứ 5 sai -> OTP_MAX_ATTEMPTS_EXCEEDED
        AppException finalEx = assertThrows(AppException.class, () -> otpService.verifyOtp(wrongReq));
        assertEquals(ErrorCode.OTP_MAX_ATTEMPTS_EXCEEDED, finalEx.getErrorCode());
    }
}
