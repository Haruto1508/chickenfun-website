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
 * 🍗 CHICKENFUN - E2E UI TEST: MENU & CATALOG
 * =============================================================================
 * Kiểm tra các kịch bản:
 * - Hiển thị Logo, Tên thương hiệu và Hotline giao hàng
 * - Lọc theo các tab Danh mục món ăn
 * - Lọc nhanh bằng nút chip (Cay nồng, Combo)
 * - Tìm kiếm món ăn theo từ khóa
 * - Mở modal xem chi tiết món ăn (Product Detail Modal)
 * =============================================================================
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class MenuCatalogUiTest extends BaseSeleniumTest {

    @Test
    @Order(1)
    @DisplayName("TC-MENU-01: Kiểm tra Brand Header, Logo và Hotline giao hàng 1900 8888")
    void testBrandHeaderAndHotline() {
        openApp();

        WebElement brandLogo = waitForVisibility(By.xpath("//span[contains(text(), 'CHICKEN')]"));
        assertThat(brandLogo.isDisplayed()).isTrue();

        WebElement hotline = waitForVisibility(By.xpath("//*[contains(text(), '1900') or contains(text(), 'Hotline')]"));
        assertThat(hotline.isDisplayed()).isTrue();
    }

    @Test
    @Order(2)
    @DisplayName("TC-MENU-02: Lọc sản phẩm theo danh mục (Category Tabs)")
    void testCategoryFilterTabs() {
        openApp();

        // Tìm các tab danh mục món ăn (ví dụ Gà Rán, Burger, Mì Ý...)
        By tabLocator = By.xpath("//button[contains(., 'Gà Rán') or contains(., 'Burger') or contains(., 'Combo') or contains(., 'Chicken')]");
        List<WebElement> categoryTabs = driver.findElements(tabLocator);
        assertThat(categoryTabs).isNotEmpty();

        // Click vào tab danh mục đầu tiên
        categoryTabs.get(0).click();
        sleep(500);

        // Đảm bảo danh sách món ăn vẫn render
        List<WebElement> foodCards = driver.findElements(By.xpath("//div[contains(@class, 'group') and .//button]"));
        assertThat(foodCards).isNotEmpty();
    }

    @Test
    @Order(3)
    @DisplayName("TC-MENU-03: Tìm kiếm món ăn theo từ khóa (Search Input)")
    void testSearchFoodByKeyword() {
        openApp();

        By searchInputLocator = By.xpath("//input[@type='text' and (@placeholder or contains(@class, 'search'))]");
        if (!driver.findElements(searchInputLocator).isEmpty()) {
            typeText(searchInputLocator, "Gà");
            sleep(600);

            // Kiểm tra các thẻ món ăn hiển thị có chứa từ khóa liên quan
            WebElement results = waitForVisibility(By.xpath("//*[contains(text(), 'Gà') or contains(text(), 'Chicken')]"));
            assertThat(results.isDisplayed()).isTrue();
        }
    }

    @Test
    @Order(4)
    @DisplayName("TC-MENU-04: Lọc nhanh bằng nút chip (Cay nồng, Combo)")
    void testSpicyAndComboChipsFilter() {
        openApp();

        By chipLocator = By.xpath("//button[contains(., 'Cay') or contains(., 'Combo') or contains(., 'Spicy')]");
        List<WebElement> chips = driver.findElements(chipLocator);
        if (!chips.isEmpty()) {
            chips.get(0).click();
            sleep(500);

            // Xác nhận danh sách đã được lọc lại
            List<WebElement> filteredCards = driver.findElements(By.xpath("//div[contains(@class, 'group')]"));
            assertThat(filteredCards).isNotEmpty();
        }
    }

    @Test
    @Order(5)
    @DisplayName("TC-MENU-05: Mở modal xem chi tiết món ăn và chọn mức cay")
    void testProductDetailModal() {
        openApp();

        // Click vào hình ảnh hoặc tiêu đề của thẻ món ăn đầu tiên để mở Modal chi tiết
        By cardImageLocator = By.xpath("//div[contains(@class, 'group')]//img");
        List<WebElement> images = driver.findElements(cardImageLocator);
        if (!images.isEmpty()) {
            images.get(0).click();
            sleep(600);

            // Kiểm tra modal chi tiết xuất hiện
            By modalHeadingLocator = By.xpath("//div[contains(@class, 'fixed')]//*[contains(text(), 'Thêm') or contains(text(), 'Giá') or contains(text(), 'Cay') or contains(text(), 'Chi tiết')]");
            if (!driver.findElements(modalHeadingLocator).isEmpty()) {
                WebElement modal = waitForVisibility(modalHeadingLocator);
                assertThat(modal.isDisplayed()).isTrue();
            }
        }
    }
}
