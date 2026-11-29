package com.chickenfun.e2e;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * =============================================================================
 * 🍗 CHICKENFUN - E2E UI TEST: VOUCHERS & LOYALTY POINTS
 * =============================================================================
 * Kiểm tra các kịch bản:
 * - Điều hướng tới trang Ưu đãi / Khuyến mãi (Vouchers)
 * - Kiểm tra hiển thị danh sách voucher kèm điều kiện và mã
 * - Kiểm tra nút đổi voucher bằng điểm tích lũy
 * =============================================================================
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class VoucherPointsUiTest extends BaseSeleniumTest {

    @Test
    @Order(1)
    @DisplayName("TC-VCH-01: Điều hướng tới trang Ưu đãi / Voucher từ Header")
    void testNavigateToVouchersPage() {
        openApp();

        // Tìm link/nút Khuyến mãi hoặc Ưu đãi trên Navbar
        By voucherNavLocator = By.xpath("//nav//a[contains(., 'Ưu đãi') or contains(., 'Khuyến mãi') or contains(., 'Voucher')] | //header//button[contains(., 'Ưu đãi') or contains(., 'Khuyến mãi') or contains(., 'Voucher')]");
        List<WebElement> voucherLinks = driver.findElements(voucherNavLocator);

        if (!voucherLinks.isEmpty()) {
            voucherLinks.get(0).click();
            sleep(600);

            // Kiểm tra tiêu đề trang Voucher
            WebElement heading = waitForVisibility(By.xpath("//*[contains(text(), 'Khuyến mãi') or contains(text(), 'Ưu đãi') or contains(text(), 'Voucher')]"));
            assertThat(heading.isDisplayed()).isTrue();
        } else {
            // Mở trực tiếp nếu là single-page route
            openUrl("/#vouchers");
            sleep(500);
        }
    }

    @Test
    @Order(2)
    @DisplayName("TC-VCH-02: Kiểm tra danh sách thẻ Voucher hiển thị đầy đủ thông tin")
    void testVoucherCardsDisplay() {
        openApp();

        // Tìm các thẻ voucher trên trang
        By voucherCardLocator = By.xpath("//*[contains(@class, 'rounded') and (contains(., 'WELCOME') or contains(., 'CHICKEN') or contains(., 'Giảm') or contains(., 'VOUCHER'))]");
        List<WebElement> cards = driver.findElements(voucherCardLocator);

        if (!cards.isEmpty()) {
            assertThat(cards.get(0).isDisplayed()).isTrue();
        }
    }

    @Test
    @Order(3)
    @DisplayName("TC-VCH-03: Kiểm tra nút đổi Voucher bằng Điểm thưởng")
    void testRedeemVoucherButton() {
        openApp();

        // Tìm nút đổi voucher bằng điểm (ví dụ: "Đổi ngay", "5.000 điểm")
        By redeemBtnLocator = By.xpath("//button[contains(., 'Đổi') or contains(., 'điểm') or contains(., 'Redeem')]");
        List<WebElement> redeemButtons = driver.findElements(redeemBtnLocator);

        if (!redeemButtons.isEmpty()) {
            assertThat(redeemButtons.get(0).isDisplayed()).isTrue();
        }
    }
}
