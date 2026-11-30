package com.chickenfun.product.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    SUCCESS("SUCCESS", "success.ok", "Thành công", HttpStatus.OK),
    UNCATEGORIZED_EXCEPTION("SYS_500", "error.system.uncategorized", "Đã xảy ra lỗi hệ thống", HttpStatus.INTERNAL_SERVER_ERROR),
    VALIDATION_FAILED("VALIDATION_FAILED", "error.validation.failed", "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),
    UNAUTHORIZED("UNAUTHORIZED", "error.auth.unauthorized", "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn", HttpStatus.UNAUTHORIZED),
    FORBIDDEN("FORBIDDEN", "error.auth.forbidden", "Bạn không có quyền thực hiện hành động này", HttpStatus.FORBIDDEN),

    // Product specific error codes
    PRODUCT_NOT_FOUND("PRD_404_NOT_FOUND", "error.product.not_found", "Không tìm thấy món ăn", HttpStatus.NOT_FOUND),
    CATEGORY_NOT_FOUND("CAT_404_NOT_FOUND", "error.category.not_found", "Không tìm thấy danh mục món ăn", HttpStatus.NOT_FOUND),

    // Upload specific error codes
    FILE_EMPTY("UPL_400_EMPTY", "error.upload.empty", "Tệp tải lên không được để trống", HttpStatus.BAD_REQUEST),
    FILE_TYPE_INVALID("UPL_400_INVALID_TYPE", "error.upload.invalid_type", "Chỉ hỗ trợ định dạng ảnh hợp lệ (JPG, PNG, WebP, GIF)", HttpStatus.BAD_REQUEST),
    FILE_SIZE_EXCEEDED("UPL_400_SIZE_EXCEEDED", "error.upload.size_exceeded", "Kích thước tệp vượt quá giới hạn 5MB cho phép", HttpStatus.BAD_REQUEST),
    FILE_NAME_INVALID("UPL_400_INVALID_NAME", "error.upload.invalid_name", "Tên tệp tin không hợp lệ, chứa ký tự nguy hiểm hoặc đuôi mở rộng kép", HttpStatus.BAD_REQUEST),
    FILE_MALICIOUS_CONTENT("UPL_400_MALICIOUS", "error.upload.malicious", "Phát hiện tệp thực thi hoặc mã độc nguy hiểm bị chặn bởi hệ thống bảo mật", HttpStatus.BAD_REQUEST),
    UPLOAD_FAILED("UPL_500_FAILED", "error.upload.failed", "Tải tệp lên hệ thống lưu trữ thất bại", HttpStatus.INTERNAL_SERVER_ERROR);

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
