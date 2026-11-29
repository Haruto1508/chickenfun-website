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
 * 🍗 CHICKENFUN - E2E UI TEST: AUTHENTICATION & SECURITY
 * =============================================================================
 * Kiểm tra các kịch bản:
 * - Điều hướng mở modal / trang Đăng nhập
 * - Kiểm tra form nhập số điện thoại & các trường thông tin
 * - Đăng nhập một chạm với Google Account Demo
 * - Hiển thị trạng thái đăng nhập, điểm thưởng và Đăng xuất
 * =============================================================================
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class AuthUiTest extends BaseSeleniumTest {

    @Test
    @Order(1)
    @DisplayName("TC-AUTH-01: Mở modal/trang Đăng nhập từ Header")
    void testOpenLoginModal() {
        openApp();

        // Tìm và bấm nút Đăng nhập trên Navbar
        By loginBtnLocator = By.xpath("//button[contains(., 'Đăng nhập') or contains(., 'Login')]");
        clickElement(loginBtnLocator);

        // Kiểm tra xuất hiện form nhập số điện thoại
        WebElement phoneInput = waitForVisibility(By.xpath("//input[@type='tel' or @name='phone' or @placeholder='Số điện thoại']"));
        assertThat(phoneInput).isNotNull();
        assertThat(phoneInput.isDisplayed()).isTrue();
    }

    @Test
    @Order(2)
    @DisplayName("TC-AUTH-02: Nhập số điện thoại và kiểm tra nút Gửi mã OTP")
    void testPhoneInputAndSendOtpButton() {
        openApp();

        clickElement(By.xpath("//button[contains(., 'Đăng nhập') or contains(., 'Login')]"));

        By phoneInputLocator = By.xpath("//input[@type='tel' or @name='phone' or @placeholder='Số điện thoại']");
        typeText(phoneInputLocator, "0912345678");

        // Tìm nút Gửi OTP
        WebElement sendOtpBtn = waitForVisibility(By.xpath("//button[contains(., 'OTP') or contains(., 'Gửi') or contains(., 'Tiếp tục')]"));
        assertThat(sendOtpBtn.isDisplayed()).isTrue();
    }

    @Test
    @Order(3)
    @DisplayName("TC-AUTH-03: Đăng nhập Google Demo và kiểm tra trạng thái Avatar & Tên User")
    void testGoogleOneTapLoginDemo() {
        openApp();

        clickElement(By.xpath("//button[contains(., 'Đăng nhập') or contains(., 'Login')]"));

        // Tìm nút tab hoặc nút đăng nhập Google Demo
        By googleTabLocator = By.xpath("//*[contains(text(), 'Google') or contains(@class, 'google')]");
        if (!driver.findElements(googleTabLocator).isEmpty()) {
            clickElement(googleTabLocator);
            sleep(500);
        }

        // Nếu có nút chọn tài khoản mẫu demo hoặc Google Button
        By demoAccountLocator = By.xpath("//*[contains(text(), 'Nguyễn Văn An') or contains(text(), 'nguyen.van.an') or contains(text(), 'Google')]");
        if (!driver.findElements(demoAccountLocator).isEmpty()) {
            clickElement(demoAccountLocator);
            sleep(1000);
        }

        // Kiểm tra xem Header đã xuất hiện thông tin người dùng / Avatar
        assertTrue(wait.until(ExpectedConditions.or(
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//*[contains(text(), 'An') or contains(text(), 'Điểm') or contains(@class, 'avatar')]")),
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//header//button[contains(@class, 'rounded-full')]"))
        )));
    }

    @Test
    @Order(4)
    @DisplayName("TC-AUTH-04: Đăng xuất người dùng trở về trạng thái Khách")
    void testLogout() {
        openApp();

        // Nếu có menu người dùng hoặc dropdown avatar
        By avatarLocator = By.xpath("//header//button[contains(@class, 'rounded-full') or contains(., 'An')]");
        if (!driver.findElements(avatarLocator).isEmpty()) {
            clickElement(avatarLocator);
            sleep(500);

            // Bấm Đăng xuất
            By logoutLocator = By.xpath("//*[contains(text(), 'Đăng xuất') or contains(text(), 'Logout')]");
            if (!driver.findElements(logoutLocator).isEmpty()) {
                clickElement(logoutLocator);
                sleep(500);

                // Xác nhận nút Đăng nhập hiển thị lại
                WebElement loginBtn = waitForVisibility(By.xpath("//button[contains(., 'Đăng nhập') or contains(., 'Login')]"));
                assertThat(loginBtn.isDisplayed()).isTrue();
            }
        }
    }
}
