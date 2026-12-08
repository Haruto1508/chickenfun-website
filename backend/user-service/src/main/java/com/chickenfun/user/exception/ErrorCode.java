package com.chickenfun.user.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    SUCCESS("SUCCESS", "success.ok", "Thành công", HttpStatus.OK),
    UNCATEGORIZED_EXCEPTION("SYS_500", "error.system.uncategorized", "Đã xảy ra lỗi hệ thống", HttpStatus.INTERNAL_SERVER_ERROR),
    VALIDATION_FAILED("VALIDATION_FAILED", "error.validation.failed", "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),
    UNAUTHORIZED("UNAUTHORIZED", "error.auth.unauthorized", "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn", HttpStatus.UNAUTHORIZED),
    FORBIDDEN("FORBIDDEN", "error.auth.forbidden", "Bạn không có quyền thực hiện hành động này", HttpStatus.FORBIDDEN),

    // User specific error codes
    USER_NOT_FOUND("USR_404_NOT_FOUND", "error.user.not_found", "Không tìm thấy thông tin người dùng", HttpStatus.NOT_FOUND),
    USER_ALREADY_EXISTS("USR_409_ALREADY_EXISTS", "error.user.already_exists", "Số điện thoại này đã được đăng ký tài khoản. Vui lòng chọn Đăng nhập.", HttpStatus.CONFLICT),
    USER_NOT_REGISTERED("USR_404_NOT_REGISTERED", "error.user.not_registered", "Số điện thoại này chưa được đăng ký. Vui lòng chuyển sang tab Đăng ký để tạo tài khoản mới.", HttpStatus.NOT_FOUND),
    USER_POINTS_INSUFFICIENT("USR_400_INSUFFICIENT_POINTS", "error.user.insufficient_points", "Số điểm tích lũy không đủ để thực hiện thao tác", HttpStatus.BAD_REQUEST),
    USER_EMAIL_REQUIRED("USR_400_EMAIL_REQUIRED", "error.user.email_required", "Email không được để trống", HttpStatus.BAD_REQUEST),
    INVALID_CREDENTIALS("AUTH_401_INVALID_CREDENTIALS", "error.auth.invalid_credentials", "Email hoặc mật khẩu không chính xác", HttpStatus.UNAUTHORIZED),
    ROLE_ACCESS_DENIED("AUTH_403_ROLE_ACCESS_DENIED", "error.auth.role_access_denied", "Tài khoản không có quyền truy cập phân hệ này", HttpStatus.FORBIDDEN),

    // OTP & Phone Auth error codes
    OTP_PHONE_REQUIRED("OTP_400_PHONE_REQUIRED", "error.otp.phone_required", "Số điện thoại không được để trống", HttpStatus.BAD_REQUEST),
    OTP_PHONE_INVALID("OTP_400_PHONE_INVALID", "error.otp.phone_invalid", "Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam 10 chữ số (03, 05, 07, 08, 09)", HttpStatus.BAD_REQUEST),
    OTP_RATE_LIMITED("OTP_429_RATE_LIMITED", "error.otp.rate_limited", "Thao tác quá nhanh. Vui lòng chờ hết thời gian đếm ngược trước khi gửi lại mã", HttpStatus.TOO_MANY_REQUESTS),
    OTP_DAILY_LIMIT_EXCEEDED("OTP_429_DAILY_LIMIT", "error.otp.daily_limit", "Bạn đã yêu cầu gửi mã quá nhiều lần trong thời gian ngắn. Vui lòng thử lại sau 15 phút", HttpStatus.TOO_MANY_REQUESTS),
    OTP_NOT_FOUND_OR_EXPIRED("OTP_400_EXPIRED", "error.otp.expired", "Mã xác thực OTP đã hết hạn hoặc không tồn tại. Vui lòng yêu cầu gửi lại mã mới", HttpStatus.BAD_REQUEST),
    OTP_INCORRECT("OTP_400_INCORRECT", "error.otp.incorrect", "Mã OTP không chính xác. Vui lòng kiểm tra lại", HttpStatus.BAD_REQUEST),
    OTP_MAX_ATTEMPTS_EXCEEDED("OTP_429_MAX_ATTEMPTS", "error.otp.max_attempts", "Bạn đã nhập sai mã OTP quá 5 lần. Mã đã bị vô hiệu hóa vì lý do bảo mật, vui lòng gửi lại mã mới", HttpStatus.TOO_MANY_REQUESTS);

    private final String code;
    private final String messageKey;
    private final String defaultMessage;
    private final HttpStatus httpStatus;

    ErrorCode(String code, String messageKey, String defaultMessage, HttpStatus httpStatus) {
        this.code = code;
        this.messageKey = messageKey;
        this.defaultMessage = defaultMessage;
        this.httpStatus = httpStatus;
    }
}
