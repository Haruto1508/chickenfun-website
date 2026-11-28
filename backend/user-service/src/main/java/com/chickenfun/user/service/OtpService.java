package com.chickenfun.user.service;

import com.chickenfun.user.dto.SendOtpRequestDto;
import com.chickenfun.user.dto.SendOtpResponseDto;
import com.chickenfun.user.dto.VerifyOtpRequestDto;
import com.chickenfun.user.exception.AppException;
import com.chickenfun.user.exception.ErrorCode;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class OtpService {

    private static final int COOLDOWN_SECONDS = 60;
    private static final int EXPIRY_SECONDS = 300; // 5 minutes
    private static final int MAX_ATTEMPTS = 5;
    private static final int MAX_REQUESTS_PER_WINDOW = 5;
    private static final long WINDOW_DURATION_MS = 15 * 60 * 1000L; // 15 minutes

    private final SecureRandom random = new SecureRandom();

    // Map: Normalized Phone -> Active OtpSession
    private final Map<String, OtpSession> otpSessions = new ConcurrentHashMap<>();

    // Map: Normalized Phone -> List of request timestamps (for anti-spam rate limiting)
    private final Map<String, List<Long>> requestHistory = new ConcurrentHashMap<>();

    @Getter
    public static class OtpSession {
        private final String phone;
        private final String otp;
        private final long createdAt;
        private final long expiresAt;
        private int attemptsLeft;
        private final long lastSentAt;

        public OtpSession(String phone, String otp, long now) {
            this.phone = phone;
            this.otp = otp;
            this.createdAt = now;
            this.lastSentAt = now;
            this.expiresAt = now + (EXPIRY_SECONDS * 1000L);
            this.attemptsLeft = MAX_ATTEMPTS;
        }

        public boolean isExpired(long now) {
            return now > expiresAt;
        }

        public synchronized int decrementAttempts() {
            if (this.attemptsLeft > 0) {
                this.attemptsLeft--;
            }
            return this.attemptsLeft;
        }
    }

    /**
     * Normalizes and validates a Vietnamese phone number.
     * Examples: "+84912345678" -> "0912345678", "0912-345-678" -> "0912345678"
     */
    public String normalizePhone(String rawPhone) {
        if (rawPhone == null || rawPhone.trim().isBlank()) {
            throw new AppException(ErrorCode.OTP_PHONE_REQUIRED);
        }

        String cleaned = rawPhone.replaceAll("[^0-9+]", "");
        if (cleaned.startsWith("+84")) {
            cleaned = "0" + cleaned.substring(3);
        } else if (cleaned.startsWith("84") && cleaned.length() == 11) {
            cleaned = "0" + cleaned.substring(2);
        }

        // Vietnam mobile regex: 10 digits starting with 03, 05, 07, 08, 09
        if (!cleaned.matches("^0[35789][0-9]{8}$")) {
            throw new AppException(ErrorCode.OTP_PHONE_INVALID);
        }

        return cleaned;
    }

    /**
     * Sends OTP with anti-spam rate limiting and cooldown checks.
     */
    public SendOtpResponseDto sendOtp(SendOtpRequestDto request) {
        String phone = normalizePhone(request.getPhone());
        long now = System.currentTimeMillis();

        // 1. Anti-spam Check 1: 60s Cooldown between requests
        OtpSession existing = otpSessions.get(phone);
        if (existing != null) {
            long elapsedSinceLastSent = now - existing.getLastSentAt();
            if (elapsedSinceLastSent < (COOLDOWN_SECONDS * 1000L)) {
                long remainingSeconds = (COOLDOWN_SECONDS * 1000L - elapsedSinceLastSent) / 1000L + 1;
                throw new AppException(
                        ErrorCode.OTP_RATE_LIMITED,
                        "Vui lòng đợi " + remainingSeconds + " giây trước khi yêu cầu mã OTP mới"
                );
            }
        }

        // 2. Anti-spam Check 2: Max 5 requests per 15 minutes window
        List<Long> history = requestHistory.computeIfAbsent(phone, k -> Collections.synchronizedList(new ArrayList<>()));
        synchronized (history) {
            history.removeIf(timestamp -> (now - timestamp) > WINDOW_DURATION_MS);
            if (history.size() >= MAX_REQUESTS_PER_WINDOW) {
                throw new AppException(
                        ErrorCode.OTP_DAILY_LIMIT_EXCEEDED,
                        "Bạn đã yêu cầu gửi mã quá nhiều lần (" + MAX_REQUESTS_PER_WINDOW + " lần / 15 phút). Vui lòng thử lại sau"
                );
            }
            history.add(now);
        }

        // 3. Generate 6-digit cryptographic random OTP
        String otp = String.format("%06d", 100000 + random.nextInt(900000));

        // 4. Store active session
        OtpSession newSession = new OtpSession(phone, otp, now);
        otpSessions.put(phone, newSession);

        log.info("[CHICKENFUN-AUTH] >>> OTP sent to phone {}: {} (valid for {}s) <<<", phone, otp, EXPIRY_SECONDS);

        return SendOtpResponseDto.builder()
                .phone(phone)
                .cooldownSeconds(COOLDOWN_SECONDS)
                .expiresInSeconds(EXPIRY_SECONDS)
                .debugOtp(otp) // exposed for seamless dev / testing mode
                .message("Mã xác thực OTP gồm 6 chữ số đã được gửi tới số điện thoại " + phone)
                .build();
    }

    /**
     * Verifies OTP with attempt limiter (max 5 tries) and single-use invalidation.
     * Returns the validated normalized phone number.
     */
    public String verifyOtp(VerifyOtpRequestDto request) {
        String phone = normalizePhone(request.getPhone());
        String userOtp = (request.getOtp() != null) ? request.getOtp().trim() : "";
        long now = System.currentTimeMillis();

        OtpSession session = otpSessions.get(phone);
        if (session == null || session.isExpired(now)) {
            otpSessions.remove(phone);
            throw new AppException(ErrorCode.OTP_NOT_FOUND_OR_EXPIRED);
        }

        if (session.getAttemptsLeft() <= 0) {
            otpSessions.remove(phone);
            throw new AppException(ErrorCode.OTP_MAX_ATTEMPTS_EXCEEDED);
        }

        if (!session.getOtp().equals(userOtp)) {
            int remaining = session.decrementAttempts();
            if (remaining <= 0) {
                otpSessions.remove(phone);
                throw new AppException(
                        ErrorCode.OTP_MAX_ATTEMPTS_EXCEEDED,
                        "Bạn đã nhập sai mã OTP quá 5 lần. Mã đã bị vô hiệu hóa vì lý do bảo mật, vui lòng yêu cầu mã mới."
                );
            }
            throw new AppException(
                    ErrorCode.OTP_INCORRECT,
                    "Mã OTP không chính xác. Bạn còn " + remaining + " lần thử."
            );
        }

        // Successfully verified: immediately remove session to prevent replay
        otpSessions.remove(phone);
        return phone;
    }
}
