package com.chickenfun.voucher.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    SUCCESS("SUCCESS", "success.ok", "Thành công", HttpStatus.OK),
    UNCATEGORIZED_EXCEPTION("SYS_500", "error.system.uncategorized", "Đã xảy ra lỗi hệ thống", HttpStatus.INTERNAL_SERVER_ERROR),
    VALIDATION_FAILED("VALIDATION_FAILED", "error.validation.failed", "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),
    UNAUTHORIZED("UNAUTHORIZED", "error.auth.unauthorized", "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn", HttpStatus.UNAUTHORIZED),
    FORBIDDEN("FORBIDDEN", "error.auth.forbidden", "Bạn không có quyền thực hiện hành động này", HttpStatus.FORBIDDEN),

    // Voucher specific error codes
    VOUCHER_CODE_EMPTY("VCH_400_EMPTY", "voucher.emptyCode", "Vui lòng nhập mã giảm giá", HttpStatus.BAD_REQUEST),
    VOUCHER_SUBTOTAL_INVALID("VCH_400_SUBTOTAL", "voucher.invalidSubtotal", "Giá trị đơn hàng phải lớn hơn 0 để áp dụng mã giảm giá", HttpStatus.BAD_REQUEST),
    VOUCHER_NOT_FOUND("VCH_404_NOT_FOUND", "voucher.invalidCode", "Mã giảm giá không tồn tại trên hệ thống", HttpStatus.NOT_FOUND),
    VOUCHER_INACTIVE("VCH_400_INACTIVE", "voucher.notActive", "Mã giảm giá hiện đang tạm ngừng hoạt động", HttpStatus.BAD_REQUEST),
    VOUCHER_EXPIRED("VCH_400_EXPIRED", "voucher.expired", "Mã giảm giá đã quá hạn sử dụng", HttpStatus.BAD_REQUEST),
    VOUCHER_MIN_ORDER_NOT_MET("VCH_400_MIN_ORDER", "voucher.minOrderNotMet", "Đơn hàng chưa đạt giá trị tối thiểu để áp dụng voucher này", HttpStatus.BAD_REQUEST),
    VOUCHER_POINTS_NOT_ENOUGH("VCH_400_POINTS", "voucher.notEnoughPoints", "Số điểm tích lũy không đủ để đổi voucher này", HttpStatus.BAD_REQUEST),
    VOUCHER_ALREADY_REDEEMED("VCH_400_ALREADY_REDEEMED", "voucher.alreadyHave", "Bạn đã đổi voucher này rồi", HttpStatus.BAD_REQUEST),
    VOUCHER_USER_REQUIRED("VCH_400_USER_REQUIRED", "voucher.mustLogin", "Vui lòng đăng nhập để đổi mã voucher", HttpStatus.BAD_REQUEST);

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
