package com.chickenfun.user.repository;

import com.chickenfun.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByPublicId(String publicId);
    Optional<User> findByGoogleId(String googleId);
    Optional<User> findByPhone(String phone);
    List<User> findByPhoneContainingOrPublicIdContainingIgnoreCaseOrNameContainingIgnoreCase(
            String phone, String publicId, String name
    );
}
