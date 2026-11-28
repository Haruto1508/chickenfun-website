package com.chickenfun.user.config;

import com.chickenfun.user.entity.User;
import com.chickenfun.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.OffsetDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;

    @Value("${app.mock-data.enabled}")
    private boolean mockDataEnabled;

    @Override
    public void run(String... args) {
        if (!mockDataEnabled || userRepository.count() > 0) {
            return;
        }

        log.info("Seeding initial mock users into PostgreSQL...");

        User user1 = User.builder()
                .publicId("usr_an_nguyen_98")
                .googleId("google_10928374829")
                .email("nguyen.van.an@gmail.com")
                .name("Nguyễn Văn An")
                .avatarUrl("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80")
                .points(15000) // 15,000 pt = 15,000 VND
                .phone("0912 345 678")
                .address("Toà nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM")
                .role("CUSTOMER")
                .createdAt(OffsetDateTime.now().minusMonths(2))
                .build();

        User user2 = User.builder()
                .publicId("usr_lan_tran_45")
                .googleId("google_83920183746")
                .email("jollibee.fan@gmail.com")
                .name("Trần Hoàng Lan")
                .avatarUrl("https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80")
                .points(28000) // 28,000 pt = 28,000 VND
                .phone("0903 999 888")
                .address("123 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM")
                .role("CUSTOMER")
                .createdAt(OffsetDateTime.now().minusMonths(1))
                .build();

        userRepository.saveAll(List.of(user1, user2));
        log.info("Finished seeding initial mock users.");
    }
}
