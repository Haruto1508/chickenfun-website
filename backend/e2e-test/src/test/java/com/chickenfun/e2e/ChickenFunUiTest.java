package com.chickenfun.e2e;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * =============================================================================
 * 🍗 CHICKENFUN - AUTOMATED END-TO-END (E2E) SMOKE TEST SUITE
 * =============================================================================
 * Kiểm tra nhanh luồng cơ bản (Smoke Test) giao diện Frontend (React / Vite).
 * Sử dụng Selenium WebDriver với cấu hình dùng chung từ BaseSeleniumTest.
 * =============================================================================
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class ChickenFunUiTest extends BaseSeleniumTest {

    @Test
    @Order(1)
    @DisplayName("TC-01: Mở trang chủ ChickenFun và kiểm tra Logo & Hotline")
    void testHomePageAndBrandHeader() {
        openApp();

        WebElement brandLogo = waitForVisibility(By.xpath("//span[contains(text(), 'CHICKEN')]"));
        assertThat(brandLogo.isDisplayed()).isTrue();

        WebElement hotline = waitForVisibility(By.xpath("//*[contains(text(), '1900') or contains(text(), 'Hotline')]"));
        assertThat(hotline.isDisplayed()).isTrue();
    }

    @Test
    @Order(2)
    @DisplayName("TC-02: Kiểm tra nút 'Đăng nhập' và điều hướng sang trang Auth")
    void testNavigateToLoginPage() {
        openApp();

        clickElement(By.xpath("//button[contains(., 'Đăng nhập') or contains(., 'Login')]"));

        WebElement phoneInput = waitForVisibility(By.xpath("//input[@type='tel' or @name='phone' or @placeholder='Số điện thoại']"));
        assertThat(phoneInput).isNotNull();
        assertThat(phoneInput.isDisplayed()).isTrue();
    }

    @Test
    @Order(3)
    @DisplayName("TC-03: Kiểm tra chuyển đổi ngôn ngữ (VI -> EN)")
    void testLanguageSwitch() {
        openApp();

        switchLanguage("en");

        assertTrue(wait.until(ExpectedConditions.or(
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//*[contains(text(), 'Menu') or contains(text(), 'Cart')]")),
                ExpectedConditions.textToBePresentInElementLocated(By.tagName("body"), "EN")
        )));
    }

    @Test
    @Order(4)
    @DisplayName("TC-04: Kiểm tra giỏ hàng (Cart Trigger Button)")
    void testCartButtonInteraction() {
        openApp();

        WebElement cartBtn = waitForClickable(By.xpath("//button[contains(., 'Giỏ') or contains(., 'Cart')]"));
        assertThat(cartBtn.isDisplayed()).isTrue();

        cartBtn.click();

        WebElement cartHeading = waitForVisibility(By.xpath("//*[contains(text(), 'Giỏ hàng') or contains(text(), 'Cart')]"));
        assertThat(cartHeading.isDisplayed()).isTrue();
    }
}
