package com.chickenfun.user.config;

import com.chickenfun.user.entity.User;
import com.chickenfun.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.mock-data.enabled}")
    private boolean mockDataEnabled;

    @Override
    public void run(String... args) {
        ensureStaffUsers();

        if (!mockDataEnabled || userRepository.count() > 3) {
            return;
        }

        if (userRepository.findByEmailIgnoreCase("nguyen.van.an@gmail.com").isEmpty()) {
            log.info("Seeding initial mock customers into PostgreSQL...");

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
            log.info("Finished seeding initial mock customers.");
        }
    }

    private void ensureStaffUsers() {
        ensureStaffAccount(
                "usr_admin_master",
                "admin@chickenfun.vn",
                "Admin@123",
                "Quản Trị Viên ChickenFun",
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
                "0909000001",
                "Trụ sở chính ChickenFun, Quận 1, TP.HCM",
                "ADMIN"
        );
        ensureStaffAccount(
                "usr_seller_pos_01",
                "seller@chickenfun.vn",
                "Seller@123",
                "Nguyễn Mai Linh (Thu Ngân POS)",
                "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
                "0909000002",
                "Chi nhánh ChickenFun Landmark 81, Bình Thạnh",
                "SELLER"
        );
        ensureStaffAccount(
                "usr_accountant_01",
                "accountant@chickenfun.vn",
                "Accountant@123",
                "Trần Minh Quang (Kế Toán Trưởng)",
                "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
                "0909000003",
                "Phòng Tài Chính ChickenFun, Quận 1, TP.HCM",
                "ACCOUNTANT"
        );
    }

    private void ensureStaffAccount(
            String publicId,
            String email,
            String rawPassword,
            String name,
            String avatarUrl,
            String phone,
            String address,
            String role
    ) {
        Optional<User> existingOpt = userRepository.findByEmailIgnoreCase(email);
        if (existingOpt.isPresent()) {
            User existing = existingOpt.get();
            boolean changed = false;
            if (existing.getPasswordHash() == null || existing.getPasswordHash().isBlank()) {
                existing.setPasswordHash(passwordEncoder.encode(rawPassword));
                changed = true;
            }
            if (!role.equalsIgnoreCase(existing.getRole())) {
                existing.setRole(role);
                changed = true;
            }
            if (changed) {
                userRepository.save(existing);
                log.info("Updated staff credentials/role for {} ({})", email, role);
            }
            return;
        }

        User staff = User.builder()
                .publicId(publicId)
                .email(email)
                .name(name)
                .avatarUrl(avatarUrl)
                .points(0)
                .phone(phone)
                .address(address)
                .role(role)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .createdAt(OffsetDateTime.now())
                .build();
        userRepository.save(staff);
        log.info("Seeded internal staff account {} ({})", email, role);
    }
}
