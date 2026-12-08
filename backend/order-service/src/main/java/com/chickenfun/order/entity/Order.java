package com.chickenfun.order.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {
    @Id
    private String id; // Internal ID

    @Column(name = "public_id", unique = true, nullable = false)
    private String publicId; // External Public ID

    @Column(name = "order_number", unique = true, nullable = false)
    private String orderNumber;

    @Column(name = "order_type", nullable = false)
    private String orderType; // DELIVERY, DINE_IN, TAKEAWAY

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "user_public_id")
    private String userPublicId;

    @Column(name = "customer_name", nullable = false)
    private String customerName;

    @Column(name = "customer_phone")
    private String customerPhone;

    @Column(name = "delivery_address", columnDefinition = "TEXT")
    private String deliveryAddress;

    @Column(name = "customer_note", columnDefinition = "TEXT")
    private String customerNote;

    @Column(nullable = false)
    private String status; // PENDING, PREPARING, READY, DELIVERING, COMPLETED, CANCELLED

    @Column(name = "payment_method", nullable = false)
    private String paymentMethod; // CASH, QR_TRANSFER, CARD

    @Column(name = "payment_status", nullable = false)
    private String paymentStatus; // PENDING, PAID, FAILED

    @Column(name = "payment_code", unique = true)
    private String paymentCode; // Clean alphanumeric code for VietQR (e.g. CF261208123456)

    @Column(name = "sepay_transaction_id", unique = true)
    private Long sepayTransactionId; // Idempotency key from SePay webhook id

    @Column(name = "paid_at")
    private OffsetDateTime paidAt;

    @Column(nullable = false)
    private BigDecimal subtotal;

    private BigDecimal tax;

    @Column(name = "delivery_fee")
    private BigDecimal deliveryFee;

    private BigDecimal discount;

    @Column(name = "voucher_code")
    private String voucherCode;

    @Column(name = "voucher_discount")
    private BigDecimal voucherDiscount;

    @Column(name = "points_used")
    private Integer pointsUsed;

    @Column(name = "points_discount")
    private BigDecimal pointsDiscount;

    @Column(name = "points_earned")
    private Integer pointsEarned;

    @Column(name = "total_amount", nullable = false)
    private BigDecimal totalAmount;

    @Column(name = "cashier_name")
    private String cashierName;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    @Column(name = "created_at")
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt = OffsetDateTime.now();
}
