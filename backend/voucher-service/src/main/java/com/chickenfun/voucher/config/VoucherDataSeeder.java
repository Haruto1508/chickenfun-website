package com.chickenfun.voucher.config;

import com.chickenfun.voucher.entity.Voucher;
import com.chickenfun.voucher.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class VoucherDataSeeder implements CommandLineRunner {

    private final VoucherRepository voucherRepository;

    @Value("${app.mock-data.enabled}")
    private boolean mockDataEnabled;

    @Override
    public void run(String... args) {
        if (!mockDataEnabled || voucherRepository.count() > 0) {
            return;
        }

        log.info("Seeding initial mock vouchers into PostgreSQL...");

        Voucher v1 = Voucher.builder()
                .publicId("vch_welcome_20")
                .code("WELCOME20")
                .titleVi("Giảm 20% Cho Khách Hàng Mới")
                .titleEn("20% Off For New Customers")
                .titleKo("신규 고객 20% 할인")
                .descriptionVi("Giảm 20% tối đa 40.000đ cho đơn từ 120.000đ (Tặng 0 điểm)")
                .descriptionEn("20% off up to 40,000 VND for orders >= 120,000 VND (0 points)")
                .descriptionKo("120,000 VND 이상 주문 시 최대 40,000 VND 20% 할인")
                .discountType("PERCENT")
                .discountValue(BigDecimal.valueOf(20))
                .minOrderAmount(BigDecimal.valueOf(120000))
                .maxDiscount(BigDecimal.valueOf(40000))
                .pointsCost(0)
                .isActive(true)
                .expiresAt(OffsetDateTime.now().plusMonths(6))
                .createdAt(OffsetDateTime.now())
                .build();

        Voucher v2 = Voucher.builder()
                .publicId("vch_chickenjoy_10")
                .code("CHICKENJOY10")
                .titleVi("Giảm 50K Combo Gà Rán Giòn")
                .titleEn("50K Off Crispy Chickenjoy Combo")
                .titleKo("크리스피 치킨 콤보 50,000 VND 할인")
                .descriptionVi("Giảm trực tiếp 50.000đ cho đơn gà từ 180.000đ (Đổi bằng 5.000 điểm)")
                .descriptionEn("50,000 VND flat discount on chicken combos >= 180,000 VND (Cost: 5,000 pts)")
                .descriptionKo("180,000 VND 이상 치킨 주문 시 50,000 VND 즉시 할인 (5,000 포인트로 교환)")
                .discountType("FIXED")
                .discountValue(BigDecimal.valueOf(50000))
                .minOrderAmount(BigDecimal.valueOf(180000))
                .pointsCost(5000)
                .isActive(true)
                .expiresAt(OffsetDateTime.now().plusMonths(6))
                .createdAt(OffsetDateTime.now())
                .build();

        Voucher v3 = Voucher.builder()
                .publicId("vch_freeship_15k")
                .code("FREESHIP")
                .titleVi("Miễn Phí Giao Hàng Siêu Tốc")
                .titleEn("Free Express Delivery Fee")
                .titleKo("무료 특급 배달")
                .descriptionVi("Giảm 15.000đ phí giao hàng cho đơn từ 80.000đ (Đổi bằng 1.500 điểm)")
                .descriptionEn("15,000 VND delivery fee voucher for orders >= 80,000 VND (Cost: 1,500 pts)")
                .descriptionKo("80,000 VND 이상 주문 시 배달비 15,000 VND 할인 (1,500 포인트로 교환)")
                .discountType("FIXED")
                .discountValue(BigDecimal.valueOf(15000))
                .minOrderAmount(BigDecimal.valueOf(80000))
                .pointsCost(1500)
                .isActive(true)
                .expiresAt(OffsetDateTime.now().plusMonths(6))
                .createdAt(OffsetDateTime.now())
                .build();

        Voucher v4 = Voucher.builder()
                .publicId("vch_family_joy")
                .code("FAMILYJOY")
                .titleVi("Giảm 15% Tiệc Combo Gia Đình")
                .titleEn("15% Off Family Bucket Feast")
                .titleKo("패밀리 버킷 파티 15% 할인")
                .descriptionVi("Giảm 15% tối đa 60.000đ cho đơn từ 250.000đ (Đổi bằng 6.000 điểm)")
                .descriptionEn("15% off up to 60,000 VND for orders >= 250,000 VND (Cost: 6,000 pts)")
                .descriptionKo("250,000 VND 이상 주문 시 최대 60,000 VND 15% 할인 (6,000 포인트로 교환)")
                .discountType("PERCENT")
                .discountValue(BigDecimal.valueOf(15))
                .minOrderAmount(BigDecimal.valueOf(250000))
                .maxDiscount(BigDecimal.valueOf(60000))
                .pointsCost(6000)
                .isActive(true)
                .expiresAt(OffsetDateTime.now().plusMonths(6))
                .createdAt(OffsetDateTime.now())
                .build();

        voucherRepository.saveAll(List.of(v1, v2, v3, v4));
        log.info("Finished seeding initial mock vouchers.");
    }
}
