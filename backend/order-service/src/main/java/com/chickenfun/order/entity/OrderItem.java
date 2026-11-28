package com.chickenfun.order.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {
    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    @JsonIgnore
    private Order order;

    @Column(name = "product_id")
    private String productId;

    @Column(name = "product_public_id")
    private String productPublicId;

    @Column(name = "product_name_vi", nullable = false)
    private String productNameVi;

    @Column(name = "product_name_en")
    private String productNameEn;

    @Column(name = "product_name_ko")
    private String productNameKo;

    @Column(name = "unit_price", nullable = false)
    private BigDecimal unitPrice;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "customization_notes", columnDefinition = "TEXT")
    private String customizationNotes;

    @Column(name = "total_price", nullable = false)
    private BigDecimal totalPrice;
}
