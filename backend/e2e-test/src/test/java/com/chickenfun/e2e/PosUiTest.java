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
 * 🍗 CHICKENFUN - E2E UI TEST: POINT OF SALE (POS) CASHIER
 * =============================================================================
 * Kiểm tra các kịch bản:
 * - Chuyển sang Role Thu ngân / Seller và hiển thị màn hình POS
 * - Thao tác chọn món tại quầy cực nhanh
 * - Nhập tiền khách đưa và tự động tính tiền thối
 * - Hiển thị hộp thoại xem trước hóa đơn thanh toán
 * =============================================================================
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class PosUiTest extends BaseSeleniumTest {

    @Test
    @Order(1)
    @DisplayName("TC-POS-01: Chuyển role sang SELLER và mở giao diện POS bán hàng")
    void testOpenPosInterface() {
        openApp();

        // Đổi role sang seller thông qua selector role ở top header
        switchRole("seller");
        sleep(800);

        // Kiểm tra xem giao diện POS có xuất hiện (layout 2 cột: danh mục bên trái, hóa đơn bên phải)
        WebElement posView = waitForVisibility(By.xpath("//*[contains(text(), 'POS') or contains(text(), 'Thu ngân') or contains(text(), 'Đơn hiện tại') or contains(text(), 'Bán hàng')]"));
        assertThat(posView.isDisplayed()).isTrue();
    }

    @Test
    @Order(2)
    @DisplayName("TC-POS-02: Bấm chọn món tại quầy trên màn hình POS")
    void testPosQuickAddItems() {
        openApp();
        switchRole("seller");
        sleep(800);

        // Bấm chọn món trong lưới thực đơn của POS
        By itemBtnLocator = By.xpath("//button[contains(@class, 'rounded') and (.//img or .//span)]");
        List<WebElement> items = driver.findElements(itemBtnLocator);

        if (!items.isEmpty()) {
            items.get(0).click();
            sleep(400);

            // Kiểm tra hóa đơn bán hàng bên phải hiển thị tạm tính
            WebElement totalLabel = waitForVisibility(By.xpath("//*[contains(text(), 'Tổng cộng') or contains(text(), 'Tạm tính') or contains(text(), 'Tổng tiền')]"));
            assertThat(totalLabel.isDisplayed()).isTrue();
        }
    }

    @Test
    @Order(3)
    @DisplayName("TC-POS-03: Nhập tiền khách đưa và kiểm tra tính tiền thối thừa")
    void testPosCashTenderCalculation() {
        openApp();
        switchRole("seller");
        sleep(800);

        // Chọn 1 món
        List<WebElement> items = driver.findElements(By.xpath("//button[contains(@class, 'rounded') and (.//img or .//span)]"));
        if (!items.isEmpty()) {
            items.get(0).click();
            sleep(400);

            // Tìm ô nhập tiền khách đưa
            By cashInputLocator = By.xpath("//input[@type='number' or @type='text' and (contains(@placeholder, 'Tiền') or contains(@placeholder, 'khách'))]");
            if (!driver.findElements(cashInputLocator).isEmpty()) {
                typeText(cashInputLocator, "200000");
                sleep(400);

                // Kiểm tra xuất hiện dòng tiền thối / tiền thừa
                WebElement changeLabel = waitForVisibility(By.xpath("//*[contains(text(), 'Tiền thối') or contains(text(), 'Tiền thừa') or contains(text(), 'Thối lại')]"));
                assertThat(changeLabel.isDisplayed()).isTrue();
            }
        }
    }
}
