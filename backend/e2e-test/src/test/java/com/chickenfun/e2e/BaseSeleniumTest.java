package com.chickenfun.e2e;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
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

/**
 * =============================================================================
 * 🍗 CHICKENFUN - BASE SELENIUM TEST SUITE
 * =============================================================================
 * Lớp cơ sở cung cấp khởi tạo WebDriver, Explicit Wait và các helper methods
 * cho toàn bộ các bài test Selenium tự động E2E của hệ thống.
 * =============================================================================
 */
public abstract class BaseSeleniumTest {

    protected static final String BASE_URL = System.getProperty("frontend.url", "http://localhost:5173");
    protected WebDriver driver;
    protected WebDriverWait wait;

    @BeforeEach
    public void setUp() {
        boolean headless = Boolean.parseBoolean(System.getProperty("headless", "false"));
        boolean hasChrome = new File("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe").exists()
                || new File("C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe").exists();

        if (hasChrome) {
            ChromeOptions chromeOptions = new ChromeOptions();
            chromeOptions.addArguments("--start-maximized");
            if (headless) {
                chromeOptions.addArguments("--headless=new");
            }
            this.driver = new ChromeDriver(chromeOptions);
        } else {
            EdgeOptions edgeOptions = new EdgeOptions();
            edgeOptions.addArguments("--start-maximized");
            if (headless) {
                edgeOptions.addArguments("--headless=new");
            }
            this.driver = new EdgeDriver(edgeOptions);
        }

        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    @AfterEach
    public void tearDown() {
        if (driver != null) {
            try {
                Thread.sleep(800);
            } catch (InterruptedException ignored) {}
            driver.quit();
        }
    }

    // -------------------------------------------------------------------------
    // COMMON HELPER METHODS
    // -------------------------------------------------------------------------

    protected void openApp() {
        driver.get(BASE_URL);
    }

    protected void openUrl(String subPath) {
        driver.get(BASE_URL + subPath);
    }

    protected WebElement waitForVisibility(By locator) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
    }

    protected WebElement waitForClickable(By locator) {
        return wait.until(ExpectedConditions.elementToBeClickable(locator));
    }

    protected void clickElement(By locator) {
        WebElement el = waitForClickable(locator);
        try {
            el.click();
        } catch (Exception e) {
            // Fallback sang click bằng JavaScript nếu bị overlay che
            ((JavascriptExecutor) driver).executeScript("arguments[0].click();", el);
        }
    }

    protected void typeText(By locator, String text) {
        WebElement el = waitForVisibility(locator);
        el.clear();
        el.sendKeys(text);
    }

    protected void switchLanguage(String lang) {
        try {
            WebElement langSelect = wait.until(
                    ExpectedConditions.presenceOfElementLocated(By.xpath("//select[contains(@class, 'uppercase')]"))
            );
            langSelect.sendKeys(lang.toLowerCase());
            sleep(400);
        } catch (Exception ignored) {}
    }

    protected void switchRole(String role) {
        try {
            WebElement roleSelect = wait.until(
                    ExpectedConditions.presenceOfElementLocated(By.xpath("//select[contains(@class, 'bg-') and (contains(., 'Khách') or contains(., 'Customer') or contains(., 'Seller') or contains(., 'Admin'))]"))
            );
            roleSelect.sendKeys(role.toLowerCase());
            sleep(400);
        } catch (Exception ignored) {}
    }

    protected void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ignored) {}
    }
}
