package com.chickenfun.eureka;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * ==============================================================================
 * 🍗 CHICKENFUN - UNIT / INTEGRATION TEST CHO EUREKA DISCOVERY SERVER
 * ==============================================================================
 * Mục đích:
 * Kiểm tra xem Eureka Discovery Server có khởi động Spring ApplicationContext thành công
 * và sẵn sàng tiếp nhận đăng ký từ các Microservices khác hay không.
 * ==============================================================================
 */
@SpringBootTest
class EurekaServerApplicationTest {

    @Test
    @DisplayName("Kiểm tra Eureka Server nạp Context và cấu hình khởi động thành công")
    void contextLoads() {
        // Nếu Spring Context nạp thành công không văng ngoại lệ thì bài test PASS.
    }
}
