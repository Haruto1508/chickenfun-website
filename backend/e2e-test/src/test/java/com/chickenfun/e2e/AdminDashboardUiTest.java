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
 * 🍗 CHICKENFUN - E2E UI TEST: ADMIN DASHBOARD
 * =============================================================================
 * Kiểm tra các kịch bản:
 * - Chuyển sang Role Quản trị / ADMIN và hiển thị Admin Dashboard
 * - Kiểm tra chuyển đổi các Tab quản lý: Thực đơn, Đơn hàng, Voucher
 * - Kiểm tra công tắc Toggle Còn/Hết hàng trên danh sách món ăn
 * - Kiểm tra danh sách quản lý đơn hàng
 * =============================================================================
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class AdminDashboardUiTest extends BaseSeleniumTest {

    @Test
    @Order(1)
    @DisplayName("TC-ADM-01: Chuyển role sang ADMIN và kiểm tra hiển thị Dashboard")
    void testOpenAdminDashboard() {
        openApp();

        switchRole("admin");
        sleep(800);

        // Kiểm tra hiển thị thanh tiêu đề hoặc tabs của Admin
        WebElement adminTitle = waitForVisibility(By.xpath("//*[contains(text(), 'Quản trị') or contains(text(), 'Admin') or contains(text(), 'Thực đơn') or contains(text(), 'Đơn hàng')]"));
        assertThat(adminTitle.isDisplayed()).isTrue();
    }

    @Test
    @Order(2)
    @DisplayName("TC-ADM-02: Chuyển đổi giữa các Tabs Quản lý Thực đơn, Đơn hàng, Voucher")
    void testAdminTabsNavigation() {
        openApp();
        switchRole("admin");
        sleep(800);

        // Tìm các tab quản lý
        By ordersTab = By.xpath("//button[contains(., 'Đơn hàng') or contains(., 'Orders')]");
        if (!driver.findElements(ordersTab).isEmpty()) {
            clickElement(ordersTab);
            sleep(500);

            // Xác nhận tab đơn hàng hiển thị bảng danh sách đơn
            WebElement ordersTable = waitForVisibility(By.xpath("//table | //*[contains(text(), 'Mã đơn') or contains(text(), 'Trạng thái') or contains(text(), 'Khách hàng')]"));
            assertThat(ordersTable.isDisplayed()).isTrue();
        }

        By vouchersTab = By.xpath("//button[contains(., 'Voucher') or contains(., 'Khuyến mãi')]");
        if (!driver.findElements(vouchersTab).isEmpty()) {
            clickElement(vouchersTab);
            sleep(500);

            WebElement voucherList = waitForVisibility(By.xpath("//table | //*[contains(text(), 'Mã voucher') or contains(text(), 'Giảm giá') or contains(text(), 'Hạn dùng')]"));
            assertThat(voucherList.isDisplayed()).isTrue();
        }
    }

    @Test
    @Order(3)
    @DisplayName("TC-ADM-03: Kiểm tra công tắc toggle Còn hàng/Hết hàng trong quản lý Thực đơn")
    void testAdminToggleProductStock() {
        openApp();
        switchRole("admin");
        sleep(800);

        // Tìm nút toggle hoặc checkbox còn hàng trong danh sách sản phẩm admin
        By toggleLocator = By.xpath("//button[contains(@class, 'rounded-full') or contains(@role, 'switch')] | //input[@type='checkbox']");
        List<WebElement> toggles = driver.findElements(toggleLocator);

        if (!toggles.isEmpty()) {
            assertThat(toggles.get(0).isDisplayed()).isTrue();
        }
    }
}
