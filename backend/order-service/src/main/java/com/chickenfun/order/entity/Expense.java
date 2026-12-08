package com.chickenfun.order.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "expenses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Expense {

    @Id
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 40)
    private String category; // INGREDIENTS, PACKAGING, UTILITIES, STAFF, RENT, MARKETING, OTHER

    @Column(name = "expense_type", nullable = false, length = 30)
    private String expenseType; // PURCHASE, OPERATING

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    private String vendor;

    @Column(name = "payment_method", nullable = false, length = 30)
    private String paymentMethod; // CASH, BANK_TRANSFER, QR_TRANSFER

    @Column(name = "reference_code", length = 60)
    private String referenceCode;

    @Column(name = "expense_date", nullable = false)
    private LocalDate expenseDate;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Column(name = "created_at")
    @Builder.Default
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at")
    @Builder.Default
    private OffsetDateTime updatedAt = OffsetDateTime.now();
}
