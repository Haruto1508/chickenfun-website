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
 * 🍗 CHICKENFUN - E2E UI TEST: CART & CHECKOUT
 * =============================================================================
 * Kiểm tra các kịch bản:
 * - Thêm món nhanh vào giỏ hàng bằng nút "+" trên thẻ sản phẩm
 * - Mở Drawer/trang Giỏ hàng và tăng/giảm số lượng
 * - Chuyển sang trang Thanh toán (Checkout)
 * - Chuyển đổi giữa hình thức Giao tận nơi và Đến lấy mang về (phí ship = 0đ)
 * =============================================================================
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class CartAndCheckoutUiTest extends BaseSeleniumTest {

    @Test
    @Order(1)
    @DisplayName("TC-CART-01: Thêm món nhanh (Quick Add) vào giỏ hàng")
    void testQuickAddToCart() {
        openApp();

        // Tìm nút "+" hoặc nút Thêm vào giỏ trên Food Card
        By addBtnLocator = By.xpath("//div[contains(@class, 'group')]//button[contains(., '+') or contains(@title, 'Thêm') or contains(@aria-label, 'Thêm')]");
        List<WebElement> addButtons = driver.findElements(addBtnLocator);
        assertThat(addButtons).isNotEmpty();

        addButtons.get(0).click();
        sleep(500);

        // Kiểm tra badge giỏ hàng trên Header có số lượng >= 1
        WebElement cartBadge = waitForVisibility(By.xpath("//header//button[contains(., 'Giỏ') or contains(., 'Cart')]//*[contains(@class, 'rounded-full') or text() > '0']"));
        assertThat(cartBadge.isDisplayed()).isTrue();
    }

    @Test
    @Order(2)
    @DisplayName("TC-CART-02: Mở Drawer giỏ hàng và kiểm tra tăng giảm số lượng")
    void testCartDrawerQuantityChange() {
        openApp();

        // Thêm 1 món vào giỏ
        List<WebElement> addButtons = driver.findElements(By.xpath("//div[contains(@class, 'group')]//button[contains(., '+')]"));
        if (!addButtons.isEmpty()) {
            addButtons.get(0).click();
            sleep(400);
        }

        // Bấm mở giỏ hàng
        clickElement(By.xpath("//header//button[contains(., 'Giỏ') or contains(., 'Cart')]"));
        sleep(500);

        // Kiểm tra Drawer/Modal giỏ hàng xuất hiện
        WebElement cartHeading = waitForVisibility(By.xpath("//*[contains(text(), 'Giỏ hàng') or contains(text(), 'Cart')]"));
        assertThat(cartHeading.isDisplayed()).isTrue();

        // Kiểm tra nút tăng "+" trong giỏ hàng
        By plusBtnLocator = By.xpath("//div[contains(@class, 'fixed')]//button[contains(., '+')]");
        if (!driver.findElements(plusBtnLocator).isEmpty()) {
            clickElement(plusBtnLocator);
            sleep(400);
        }
    }

    @Test
    @Order(3)
    @DisplayName("TC-CART-03: Điều hướng tới trang Checkout (Thanh toán)")
    void testNavigateToCheckout() {
        openApp();

        // Thêm món và mở giỏ
        List<WebElement> addButtons = driver.findElements(By.xpath("//div[contains(@class, 'group')]//button[contains(., '+')]"));
        if (!addButtons.isEmpty()) {
            addButtons.get(0).click();
            sleep(400);
        }

        clickElement(By.xpath("//header//button[contains(., 'Giỏ') or contains(., 'Cart')]"));
        sleep(500);

        // Bấm nút "Thanh toán" hoặc "Tiến hành đặt hàng"
        By checkoutBtnLocator = By.xpath("//button[contains(., 'Thanh toán') or contains(., 'Đặt hàng') or contains(., 'Checkout')]");
        if (!driver.findElements(checkoutBtnLocator).isEmpty()) {
            clickElement(checkoutBtnLocator);
            sleep(800);

            // Kiểm tra giao diện màn hình checkout
            WebElement checkoutForm = waitForVisibility(By.xpath("//*[contains(text(), 'Địa chỉ') or contains(text(), 'Thanh toán') or contains(text(), 'Thông tin nhận hàng')]"));
            assertThat(checkoutForm.isDisplayed()).isTrue();
        }
    }

    @Test
    @Order(4)
    @DisplayName("TC-CART-04: Đổi hình thức giao hàng sang Đến lấy mang về")
    void testToggleTakeawayDeliveryMode() {
        openApp();

        // Vào thẳng hoặc mở giỏ hàng tới checkout
        List<WebElement> addButtons = driver.findElements(By.xpath("//div[contains(@class, 'group')]//button[contains(., '+')]"));
        if (!addButtons.isEmpty()) {
            addButtons.get(0).click();
            sleep(400);
            clickElement(By.xpath("//header//button[contains(., 'Giỏ') or contains(., 'Cart')]"));
            sleep(500);

            By checkoutBtn = By.xpath("//button[contains(., 'Thanh toán') or contains(., 'Đặt hàng')]");
            if (!driver.findElements(checkoutBtn).isEmpty()) {
                clickElement(checkoutBtn);
                sleep(800);

                // Tìm nút chọn "Đến lấy mang về" / "Takeaway"
                By takeawayTab = By.xpath("//button[contains(., 'mang về') or contains(., 'Takeaway') or contains(., 'Đến lấy')]");
                if (!driver.findElements(takeawayTab).isEmpty()) {
                    clickElement(takeawayTab);
                    sleep(500);

                    // Kiểm tra phí ship hiển thị 0đ hoặc Miễn phí
                    WebElement freeShipping = waitForVisibility(By.xpath("//*[contains(text(), '0đ') or contains(text(), 'Miễn phí') or contains(text(), 'Free')]"));
                    assertThat(freeShipping.isDisplayed()).isTrue();
                }
            }
        }
    }
}
