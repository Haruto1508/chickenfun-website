package com.chickenfun.order.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "delivery_addresses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeliveryAddress {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // Internal ID

    @Column(name = "public_id", unique = true, nullable = false)
    private String publicId; // External Public ID (e.g. addr_home_01)

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "user_public_id")
    private String userPublicId;

    @Column(name = "recipient_name", nullable = false)
    private String recipientName;

    @Column(name = "phone_number", nullable = false)
    private String phoneNumber;

    @Column(name = "address_line", nullable = false, columnDefinition = "TEXT")
    private String addressLine;

    private String ward;
    private String district;

    @Builder.Default
    private String city = "TP. Hồ Chí Minh";

    @Builder.Default
    private String label = "HOME"; // HOME, OFFICE, OTHER

    @Column(name = "is_default")
    @Builder.Default
    private Boolean isDefault = false;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at")
    @Builder.Default
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at")
    @Builder.Default
    private OffsetDateTime updatedAt = OffsetDateTime.now();
}
