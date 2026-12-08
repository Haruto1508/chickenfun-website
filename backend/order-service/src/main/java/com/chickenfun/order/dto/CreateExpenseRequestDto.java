package com.chickenfun.order.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateExpenseRequestDto {
    @NotBlank(message = "Tên khoản chi không được để trống")
    private String title;

    @NotBlank(message = "Danh mục chi phí không được để trống")
    private String category;

    private String expenseType;

    @NotNull(message = "Số tiền không được để trống")
    @DecimalMin(value = "1", message = "Số tiền phải lớn hơn 0")
    private BigDecimal amount;

    private String vendor;
    private String paymentMethod;
    private String referenceCode;
    private LocalDate expenseDate;
    private String note;
    private String createdBy;
}
