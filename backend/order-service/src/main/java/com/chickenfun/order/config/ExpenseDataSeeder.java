package com.chickenfun.order.config;

import com.chickenfun.order.entity.Expense;
import com.chickenfun.order.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class ExpenseDataSeeder implements CommandLineRunner {

    private final ExpenseRepository expenseRepository;

    @Value("${app.mock-data.enabled:true}")
    private boolean mockDataEnabled;

    @Override
    public void run(String... args) {
        if (!mockDataEnabled || expenseRepository.count() > 0) {
            return;
        }

        LocalDate today = LocalDate.now();
        List<Expense> seeds = List.of(
                Expense.builder()
                        .id("exp_seed_001")
                        .title("Nhập thịt gà tươi CP (35kg) & bột chiên giòn")
                        .category("INGREDIENTS")
                        .expenseType("PURCHASE")
                        .amount(BigDecimal.valueOf(2450000))
                        .vendor("CP Foods Việt Nam")
                        .paymentMethod("BANK_TRANSFER")
                        .referenceCode("HD-CP-261201")
                        .expenseDate(today.minusDays(6))
                        .note("Đơn nhập nguyên liệu định kỳ tuần")
                        .createdBy("Kế toán trưởng")
                        .build(),
                Expense.builder()
                        .id("exp_seed_002")
                        .title("Nhập dầu ăn công nghiệp & tương ớt gói")
                        .category("INGREDIENTS")
                        .expenseType("PURCHASE")
                        .amount(BigDecimal.valueOf(980000))
                        .vendor("Tường An Distributor")
                        .paymentMethod("QR_TRANSFER")
                        .referenceCode("HD-TA-261204")
                        .expenseDate(today.minusDays(3))
                        .note("Dầu chiên bếp chính + 10 thùng tương")
                        .createdBy("Kế toán trưởng")
                        .build(),
                Expense.builder()
                        .id("exp_seed_003")
                        .title("Hộp giấy đựng gà rán & túi kraft in logo")
                        .category("PACKAGING")
                        .expenseType("PURCHASE")
                        .amount(BigDecimal.valueOf(620000))
                        .vendor("Bao Bì Xanh Sài Gòn")
                        .paymentMethod("CASH")
                        .referenceCode("HD-BB-261205")
                        .expenseDate(today.minusDays(2))
                        .note("2.000 hộp + túi mang về")
                        .createdBy("Thu ngân Q1")
                        .build(),
                Expense.builder()
                        .id("exp_seed_004")
                        .title("Tiền điện & gas hệ thống bếp chiên tháng 12")
                        .category("UTILITIES")
                        .expenseType("OPERATING")
                        .amount(BigDecimal.valueOf(1350000))
                        .vendor("EVN HCMC & PetroGas")
                        .paymentMethod("BANK_TRANSFER")
                        .referenceCode("EVN-122026")
                        .expenseDate(today.minusDays(1))
                        .note("Thanh toán định kỳ")
                        .createdBy("Kế toán trưởng")
                        .build(),
                Expense.builder()
                        .id("exp_seed_005")
                        .title("Chạy quảng cáo ưu đãi Combo Gia Đình")
                        .category("MARKETING")
                        .expenseType("OPERATING")
                        .amount(BigDecimal.valueOf(450000))
                        .vendor("Meta Ads")
                        .paymentMethod("QR_TRANSFER")
                        .referenceCode("ADS-261208")
                        .expenseDate(today)
                        .note("Ngân sách chiến dịch cuối tuần")
                        .createdBy("Admin")
                        .build()
        );

        expenseRepository.saveAll(seeds);
        log.info("Seeded {} initial accounting expense records into PostgreSQL.", seeds.size());
    }
}
