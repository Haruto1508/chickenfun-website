package com.chickenfun.e2e;

import org.junit.jupiter.api.*;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.edge.EdgeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.io.File;
import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * =============================================================================
 * 🍗 CHICKENFUN - AUTOMATED END-TO-END (E2E) UI TESTING SUITE
 * =============================================================================
 * Lớp kiểm thử tự động toàn diện giao diện Frontend (React / Vite) sử dụng Selenium 4.
 *
 * 💡 ĐIỂM ĐẶC BIỆT CỦA BÀI TEST NÀY:
 * 1. Tự động tương thích với cả Microsoft Edge và Google Chrome trên máy Windows.
 * 2. Không cần tải hay cài đặt file chromedriver.exe thủ công (Selenium 4 tự quản lý).
 * 3. Ứng dụng Explicit Wait (WebDriverWait) giúp kịch bản kiểm thử chạy mượt mà,
 *    không bị phụ thuộc vào tốc độ mạng hay render của React SPA.
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class ChickenFunUiTest {

    // Địa chỉ Frontend Vite đang chạy
    private static final String BASE_URL = "http://localhost:5173";

    private WebDriver driver;
    private WebDriverWait wait;

    /**
     * @BeforeEach: Phương thức này được JUnit 5 tự động gọi trước MỖI bài test.
     * Nhiệm vụ: Khởi tạo trình duyệt, cấu hình cửa sổ và thời gian chờ (Timeout).
     */
    @BeforeEach
    void setUp() {
        // Tự động phát hiện trình duyệt khả dụng trên máy: ưu tiên Chrome, nếu không có sẽ dùng Edge
        boolean hasChrome = new File("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe").exists()
                || new File("C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe").exists();

        if (hasChrome) {
            ChromeOptions chromeOptions = new ChromeOptions();
            chromeOptions.addArguments("--start-maximized");
            // chromeOptions.addArguments("--headless"); // Bỏ chú thích nếu muốn chạy ngầm trên CI/CD
            this.driver = new ChromeDriver(chromeOptions);
        } else {
            // Mặc định hệ điều hành Windows luôn có sẵn Microsoft Edge
            EdgeOptions edgeOptions = new EdgeOptions();
            edgeOptions.addArguments("--start-maximized");
            // edgeOptions.addArguments("--headless"); // Bỏ chú thích nếu muốn chạy ngầm trên CI/CD
            this.driver = new EdgeDriver(edgeOptions);
        }

        // Khởi tạo WebDriverWait với thời gian timeout tối đa là 10 giây
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    /**
     * @AfterEach: Được gọi sau khi kết thúc MỖI bài test.
     * Nhiệm vụ: Tắt trình duyệt giải phóng bộ nhớ RAM.
     */
    @AfterEach
    void tearDown() {
        if (driver != null) {
            // Tạm dừng 1.5 giây để bạn kịp nhìn thấy giao diện trước khi tự động đóng
            try { Thread.sleep(1500); } catch (InterruptedException ignored) {}
            driver.quit();
        }
    }

    // -------------------------------------------------------------------------
    // TEST CASES (CÁC KỊCH BẢN KIỂM THỬ GIAO DIỆN)
    // -------------------------------------------------------------------------

    @Test
    @Order(1)
    @DisplayName("TC-01: Mở trang chủ ChickenFun và kiểm tra Logo & Hotline")
    void testHomePageAndBrandHeader() {
        // 1. Điều hướng trình duyệt tới trang chủ
        driver.get(BASE_URL);

        // 2. Chờ cho thanh Navbar được tải và xuất hiện thẻ chứa tên thương hiệu CHICKENFUN
        WebElement brandLogo = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//span[contains(text(), 'CHICKEN')]"))
        );
        assertThat(brandLogo.isDisplayed()).isTrue();

        // 3. Kiểm tra xem hotline giao hàng có hiển thị không (1900 8888)
        WebElement hotline = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//*[contains(text(), '1900') or contains(text(), 'Hotline')]"))
        );
        assertThat(hotline.isDisplayed()).isTrue();
    }

    @Test
    @Order(2)
    @DisplayName("TC-02: Kiểm tra nút 'Đăng nhập' và điều hướng sang trang Auth")
    void testNavigateToLoginPage() {
        // 1. Mở trang chủ
        driver.get(BASE_URL);

        // 2. Tìm nút Đăng nhập trên thanh điều hướng (Navbar)
        WebElement loginBtn = wait.until(
                ExpectedConditions.elementToBeClickable(By.xpath("//button[contains(., 'Đăng nhập') or contains(., 'Login')]"))
        );
        loginBtn.click();

        // 3. Kiểm tra xem giao diện đã chuyển sang trang Đăng nhập hay chưa (tìm ô nhập số điện thoại hoặc mật khẩu)
        WebElement phoneInput = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//input[@type='tel' or @name='phone' or @placeholder='Số điện thoại']"))
        );
        assertThat(phoneInput).isNotNull();
        assertThat(phoneInput.isDisplayed()).isTrue();
    }

    @Test
    @Order(3)
    @DisplayName("TC-03: Kiểm tra chuyển đổi ngôn ngữ (VI -> EN)")
    void testLanguageSwitch() {
        // 1. Mở trang chủ
        driver.get(BASE_URL);

        // 2. Tìm thẻ <select> chứa bộ chọn ngôn ngữ
        WebElement langSelect = wait.until(
                ExpectedConditions.presenceOfElementLocated(By.xpath("//select[contains(@class, 'uppercase')]"))
        );

        // 3. Chọn ngôn ngữ Tiếng Anh ('en')
        langSelect.sendKeys("en");

        // 4. Chờ cho giao diện render lại và kiểm tra chữ hiển thị sang Tiếng Anh
        assertTrue(wait.until(ExpectedConditions.or(
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//*[contains(text(), 'Menu') or contains(text(), 'Cart')]")),
                ExpectedConditions.textToBePresentInElementLocated(By.tagName("body"), "EN")
        )));
    }

    @Test
    @Order(4)
    @DisplayName("TC-04: Kiểm tra giỏ hàng (Cart Trigger Button)")
    void testCartButtonInteraction() {
        // 1. Mở trang chủ
        driver.get(BASE_URL);

        // 2. Tìm nút Giỏ hàng trên thanh Navbar
        WebElement cartBtn = wait.until(
                ExpectedConditions.elementToBeClickable(By.xpath("//button[contains(., 'Giỏ') or contains(., 'Cart')]"))
        );
        assertThat(cartBtn.isDisplayed()).isTrue();

        // 3. Click vào giỏ hàng
        cartBtn.click();

        // 4. Kiểm tra trang hoặc Drawer giỏ hàng xuất hiện
        WebElement cartHeading = wait.until(
                ExpectedConditions.visibilityOfElementLocated(By.xpath("//*[contains(text(), 'Giỏ hàng') or contains(text(), 'Cart')]"))
        );
        assertThat(cartHeading.isDisplayed()).isTrue();
    }
}
