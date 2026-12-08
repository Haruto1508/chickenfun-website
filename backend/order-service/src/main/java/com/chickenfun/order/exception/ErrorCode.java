package com.chickenfun.order.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {
    SUCCESS("SUCCESS", "success.ok", "Thành công", HttpStatus.OK),
    UNCATEGORIZED_EXCEPTION("SYS_500", "error.system.uncategorized", "Đã xảy ra lỗi hệ thống", HttpStatus.INTERNAL_SERVER_ERROR),
    VALIDATION_FAILED("VALIDATION_FAILED", "error.validation.failed", "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),
    UNAUTHORIZED("UNAUTHORIZED", "error.auth.unauthorized", "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn", HttpStatus.UNAUTHORIZED),
    FORBIDDEN("FORBIDDEN", "error.auth.forbidden", "Bạn không có quyền thực hiện hành động này", HttpStatus.FORBIDDEN),

    // Order specific error codes
    ORDER_ITEMS_EMPTY("ORD_400_ITEMS_EMPTY", "error.order.items_empty", "Đơn hàng phải có ít nhất 1 món ăn!", HttpStatus.BAD_REQUEST),
    ORDER_ITEM_QUANTITY_INVALID("ORD_400_QTY_INVALID", "error.order.invalid_quantity", "Số lượng món ăn phải lớn hơn 0", HttpStatus.BAD_REQUEST),
    ORDER_DELIVERY_ADDRESS_REQUIRED("ORD_400_ADDR_REQUIRED", "error.order.address_required", "Vui lòng nhập địa chỉ giao hàng", HttpStatus.BAD_REQUEST),
    ORDER_DELIVERY_PHONE_REQUIRED("ORD_400_PHONE_REQUIRED", "error.order.phone_required", "Vui lòng nhập số điện thoại người nhận", HttpStatus.BAD_REQUEST),
    ORDER_STATUS_MISSING("ORD_400_STATUS_MISSING", "error.order.status_missing", "Thiếu trạng thái cập nhật (status)", HttpStatus.BAD_REQUEST),
    ORDER_STATUS_INVALID("ORD_400_STATUS_INVALID", "error.order.status_invalid", "Trạng thái đơn hàng không hợp lệ", HttpStatus.BAD_REQUEST),
    ORDER_NOT_FOUND("ORD_404_NOT_FOUND", "error.order.not_found", "Không tìm thấy đơn hàng", HttpStatus.NOT_FOUND),
    ORDER_ALREADY_COMPLETED("ORD_409_COMPLETED", "error.order.already_completed", "Đơn hàng đã hoàn thành, không thể chuyển sang trạng thái khác", HttpStatus.CONFLICT),
    ORDER_ALREADY_CANCELLED("ORD_409_CANCELLED", "error.order.already_cancelled", "Đơn hàng đã bị hủy, không thể kích hoạt lại trạng thái", HttpStatus.CONFLICT),
    PAYMENT_STATUS_INVALID("FIN_400_PAYMENT_STATUS", "error.finance.payment_status_invalid", "Trạng thái thanh toán không hợp lệ (chỉ chấp nhận PENDING, PAID, FAILED)", HttpStatus.BAD_REQUEST),
    ORDER_CANCELLED_RECONCILE_FORBIDDEN("FIN_409_CANCELLED", "error.finance.cancelled_order", "Không thể đối soát thu tiền cho đơn hàng đã bị hủy", HttpStatus.CONFLICT),
    EXPENSE_NOT_FOUND("FIN_404_EXPENSE_NOT_FOUND", "error.finance.expense_not_found", "Không tìm thấy khoản chi phí", HttpStatus.NOT_FOUND);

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
