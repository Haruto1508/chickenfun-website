package com.chickenfun.user.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // Internal Database PK

    @Column(name = "public_id", unique = true, nullable = false, length = 50)
    private String publicId; // External Public ID: e.g. "usr_an_nguyen_98"

    @Column(name = "google_id", unique = true, length = 100)
    private String googleId;

    @Column(unique = true, nullable = false, length = 150)
    private String email;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "avatar_url", columnDefinition = "TEXT")
    private String avatarUrl;

    @Column(nullable = false)
    @Builder.Default
    private Integer points = 0; // 100 pt = 100 VND

    @Column(length = 20)
    private String phone;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 20)
    @Builder.Default
    private String role = "CUSTOMER";

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }
        if (points == null) {
            points = 0;
        }
        if (role == null) {
            role = "CUSTOMER";
        }
    }
}
