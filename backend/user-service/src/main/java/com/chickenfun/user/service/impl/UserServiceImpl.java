package com.chickenfun.user.service.impl;

import com.chickenfun.user.dto.*;
import com.chickenfun.user.entity.User;
import com.chickenfun.user.exception.AppException;
import com.chickenfun.user.exception.ErrorCode;
import com.chickenfun.user.repository.UserRepository;
import com.chickenfun.user.service.GoogleTokenVerifierService;
import com.chickenfun.user.service.OtpService;
import com.chickenfun.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final OtpService otpService;
    private final PasswordEncoder passwordEncoder;
    private final GoogleTokenVerifierService googleTokenVerifierService;

    @Override
    public SendOtpResponseDto sendOtp(SendOtpRequestDto request) {
        String cleanPhone = otpService.normalizePhone(request.getPhone());

        // Kiểm tra tính hợp lệ theo mục đích gửi OTP
        if ("REGISTER".equalsIgnoreCase(request.getType())) {
            if (userRepository.findByPhone(cleanPhone).isPresent()) {
                throw new AppException(
                        ErrorCode.USER_ALREADY_EXISTS,
                        "Số điện thoại " + cleanPhone + " đã được đăng ký tài khoản trước đó. Vui lòng chuyển sang tab Đăng nhập."
                );
            }
        } else if ("LOGIN".equalsIgnoreCase(request.getType())) {
            if (userRepository.findByPhone(cleanPhone).isEmpty()) {
                throw new AppException(
                        ErrorCode.USER_NOT_REGISTERED,
                        "Số điện thoại " + cleanPhone + " chưa được đăng ký. Vui lòng chuyển sang tab Đăng ký để tạo tài khoản mới và nhận 5.000 điểm chào mừng."
                );
            }
        }

        return otpService.sendOtp(request);
    }

    @Override
    public UserResponseDto verifyOtpAndLoginOrRegister(VerifyOtpRequestDto request) {
        String cleanPhone = otpService.verifyOtp(request);
        Optional<User> existing = userRepository.findByPhone(cleanPhone);

        // Kiểm tra ràng buộc theo mode xác thực
        if ("REGISTER".equalsIgnoreCase(request.getType()) && existing.isPresent()) {
            throw new AppException(
                    ErrorCode.USER_ALREADY_EXISTS,
                    "Số điện thoại " + cleanPhone + " đã tồn tại trên hệ thống. Vui lòng đăng nhập."
            );
        } else if ("LOGIN".equalsIgnoreCase(request.getType()) && existing.isEmpty()) {
            throw new AppException(
                    ErrorCode.USER_NOT_REGISTERED,
                    "Số điện thoại " + cleanPhone + " chưa được đăng ký. Vui lòng đăng ký tài khoản mới."
            );
        }

        User user;
        if (existing.isPresent()) {
            user = existing.get();
            if (user.getRole() != null && !"CUSTOMER".equalsIgnoreCase(user.getRole().trim())) {
                throw new AppException(
                        ErrorCode.ROLE_ACCESS_DENIED,
                        "Tài khoản nội bộ phải đăng nhập bằng email và mật khẩu tại phân hệ tương ứng"
                );
            }
            if (request.getName() != null && !request.getName().isBlank()) {
                user.setName(request.getName().trim());
            }
            if (request.getAvatarUrl() != null && !request.getAvatarUrl().isBlank()) {
                user.setAvatarUrl(request.getAvatarUrl());
            }
            user = userRepository.save(user);
        } else {
            String suffix = UUID.randomUUID().toString().substring(0, 4);
            String publicId = "usr_p" + cleanPhone.substring(cleanPhone.length() - 4) + "_" + suffix;
            String displayName = (request.getName() != null && !request.getName().isBlank())
                    ? request.getName().trim()
                    : "Khách hàng " + cleanPhone.substring(0, 3) + "***" + cleanPhone.substring(7);

            user = User.builder()
                    .publicId(publicId)
                    .phone(cleanPhone)
                    .email(cleanPhone + "@phone.chickenfun.vn")
                    .name(displayName)
                    .avatarUrl(request.getAvatarUrl() != null && !request.getAvatarUrl().isBlank()
                            ? request.getAvatarUrl()
                            : "https://api.dicebear.com/7.x/bottts/svg?seed=" + cleanPhone)
                    .points(5000) // Welcome bonus 5,000 pts = 5,000 VND
                    .role("CUSTOMER")
                    .createdAt(OffsetDateTime.now())
                    .build();
            user = userRepository.save(user);
        }

        return mapToDto(user);
    }

    @Override
    public UserResponseDto loginWithGoogle(GoogleAuthRequestDto request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        String name = request.getName();
        String avatarUrl = request.getAvatarUrl();
        String googleId = request.getGoogleId();
        boolean hasVerifiedToken = request.getIdToken() != null && !request.getIdToken().isBlank();

        if (hasVerifiedToken) {
            GoogleTokenVerifierService.GoogleTokenPayload verified =
                    googleTokenVerifierService.verifyIdToken(request.getIdToken());
            email = verified.getEmail();
            if (verified.getName() != null && !verified.getName().isBlank()) {
                name = verified.getName();
            }
            if (verified.getAvatarUrl() != null && !verified.getAvatarUrl().isBlank()) {
                avatarUrl = verified.getAvatarUrl();
            }
            if (verified.getGoogleId() != null && !verified.getGoogleId().isBlank()) {
                googleId = verified.getGoogleId();
            }
        }

        if (email.isBlank()) {
            throw new AppException(ErrorCode.USER_EMAIL_REQUIRED);
        }

        Optional<User> existing = userRepository.findByEmailIgnoreCase(email);
        String mode = request.getMode() != null ? request.getMode().trim().toUpperCase() : "GENERAL";

        if ("REGISTER".equals(mode) && existing.isPresent()) {
            User existingUser = existing.get();
            if (existingUser.getRole() != null && !"CUSTOMER".equalsIgnoreCase(existingUser.getRole().trim())) {
                throw new AppException(
                        ErrorCode.ROLE_ACCESS_DENIED,
                        "Tài khoản nội bộ phải đăng nhập bằng email và mật khẩu tại phân hệ tương ứng"
                );
            }
            throw new AppException(ErrorCode.GOOGLE_EMAIL_ALREADY_REGISTERED);
        }

        if ("LOGIN".equals(mode) && existing.isEmpty() && !hasVerifiedToken) {
            throw new AppException(ErrorCode.GOOGLE_ACCOUNT_NOT_REGISTERED);
        }

        User user;
        if (existing.isPresent()) {
            user = existing.get();
            if (user.getRole() != null && !"CUSTOMER".equalsIgnoreCase(user.getRole().trim())) {
                throw new AppException(
                        ErrorCode.ROLE_ACCESS_DENIED,
                        "Tài khoản nội bộ phải đăng nhập bằng email và mật khẩu tại phân hệ tương ứng"
                );
            }
            if (name != null && !name.isBlank()) {
                user.setName(name.trim());
            }
            if (avatarUrl != null && !avatarUrl.isBlank()) {
                user.setAvatarUrl(avatarUrl.trim());
            }
            if (googleId != null && !googleId.isBlank()) {
                user.setGoogleId(googleId.trim());
            }
            user = userRepository.save(user);
        } else {
            String usernamePart = email.split("@")[0].replaceAll("[^a-zA-Z0-9]", "");
            if (usernamePart.isBlank()) {
                usernamePart = "googleuser";
            }
            String suffix = UUID.randomUUID().toString().substring(0, 4);
            String publicId = "usr_" + usernamePart + "_" + suffix;

            user = User.builder()
                    .publicId(publicId)
                    .email(email)
                    .name(name != null && !name.isBlank() ? name.trim() : usernamePart)
                    .avatarUrl(avatarUrl != null && !avatarUrl.isBlank()
                            ? avatarUrl.trim()
                            : "https://api.dicebear.com/7.x/bottts/svg?seed=" + usernamePart)
                    .googleId(googleId != null && !googleId.isBlank() ? googleId.trim() : "google_" + UUID.randomUUID().toString().substring(0, 8))
                    .points(5000) // Welcome bonus 5,000 pts = 5,000 VND
                    .role("CUSTOMER")
                    .createdAt(OffsetDateTime.now())
                    .build();
            user = userRepository.save(user);
        }

        return mapToDto(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDto loginWithPassword(StaffLoginRequestDto request) {
        if (request.getEmail() == null || request.getEmail().isBlank()
                || request.getPassword() == null || request.getPassword().isBlank()) {
            throw new AppException(ErrorCode.INVALID_CREDENTIALS);
        }

        String email = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_CREDENTIALS));

        if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()
                || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new AppException(ErrorCode.INVALID_CREDENTIALS);
        }

        String userRole = user.getRole() != null ? user.getRole().trim().toUpperCase() : "CUSTOMER";
        if ("CUSTOMER".equals(userRole)) {
            throw new AppException(ErrorCode.ROLE_ACCESS_DENIED);
        }

        if (request.getRequiredRole() != null && !request.getRequiredRole().isBlank()) {
            String requiredRole = request.getRequiredRole().trim().toUpperCase();
            if (!userRole.equals(requiredRole)) {
                throw new AppException(
                        ErrorCode.ROLE_ACCESS_DENIED,
                        "Tài khoản thuộc phân hệ " + userRole + ", không có quyền truy cập phân hệ " + requiredRole
                );
            }
        }

        return mapToDto(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDto getUserByPublicId(String publicId) {
        return userRepository.findByPublicId(publicId)
                .map(this::mapToDto)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với mã " + publicId));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDto getUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email.trim().toLowerCase())
                .map(this::mapToDto)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với email " + email));
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<UserResponseDto> searchUsers(String query) {
        if (query == null || query.trim().isBlank()) {
            return userRepository.findAll().stream().map(this::mapToDto).collect(java.util.stream.Collectors.toList());
        }
        String q = query.trim();
        return userRepository.findByPhoneContainingOrPublicIdContainingIgnoreCaseOrNameContainingIgnoreCase(q, q, q)
                .stream().map(this::mapToDto).collect(java.util.stream.Collectors.toList());
    }

    @Override
    public UserResponseDto updatePoints(String publicId, UpdatePointsRequestDto request) {
        User user = userRepository.findByPublicId(publicId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với mã " + publicId));

        int newPoints = user.getPoints() + request.getPointsDelta();
        if (newPoints < 0) {
            throw new AppException(ErrorCode.USER_POINTS_INSUFFICIENT,
                    "Số điểm tích lũy không đủ để thực hiện thao tác (hiện có " + user.getPoints() + " điểm)");
        }

        user.setPoints(newPoints);
        user = userRepository.save(user);
        return mapToDto(user);
    }

    @Override
    public UserResponseDto updateProfile(String publicId, UserResponseDto updateRequest) {
        User user = userRepository.findByPublicId(publicId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với mã " + publicId));

        if (updateRequest.getName() != null && !updateRequest.getName().isBlank()) {
            user.setName(updateRequest.getName().trim());
        }
        if (updateRequest.getPhone() != null) {
            user.setPhone(updateRequest.getPhone().trim());
        }
        if (updateRequest.getAddress() != null) {
            user.setAddress(updateRequest.getAddress().trim());
        }
        if (updateRequest.getAvatarUrl() != null) {
            user.setAvatarUrl(updateRequest.getAvatarUrl());
        }
        return mapToDto(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<UserResponseDto> listStaffAccounts() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() != null && !"CUSTOMER".equalsIgnoreCase(u.getRole().trim()))
                .sorted((a, b) -> {
                    OffsetDateTime ta = a.getCreatedAt();
                    OffsetDateTime tb = b.getCreatedAt();
                    if (ta == null && tb == null) return 0;
                    if (ta == null) return 1;
                    if (tb == null) return -1;
                    return tb.compareTo(ta);
                })
                .map(this::mapToDto)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    public UserResponseDto createStaffAccount(CreateStaffAccountRequestDto request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        String staffRole = normalizeAndValidateStaffRole(request.getRole());
        String cleanPrefix = staffRole.toLowerCase();
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        String publicId = "usr_" + cleanPrefix + "_" + suffix;
        String cleanName = request.getName().trim();

        User staff = User.builder()
                .publicId(publicId)
                .email(email)
                .name(cleanName)
                .phone(request.getPhone() != null && !request.getPhone().isBlank() ? request.getPhone().trim() : null)
                .address(request.getAddress() != null && !request.getAddress().isBlank() ? request.getAddress().trim() : null)
                .avatarUrl("https://api.dicebear.com/7.x/bottts/svg?seed=" + email.split("@")[0])
                .points(0)
                .role(staffRole)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .createdAt(OffsetDateTime.now())
                .build();

        return mapToDto(userRepository.save(staff));
    }

    @Override
    public UserResponseDto updateStaffRole(String publicId, UpdateStaffRoleRequestDto request) {
        User user = userRepository.findByPublicId(publicId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy người dùng với mã " + publicId));
        String staffRole = normalizeAndValidateStaffRole(request.getRole());
        user.setRole(staffRole);
        return mapToDto(userRepository.save(user));
    }

    private String normalizeAndValidateStaffRole(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            throw new AppException(ErrorCode.INVALID_STAFF_ROLE);
        }
        String normalized = rawRole.trim().toUpperCase();
        if (!"SELLER".equals(normalized) && !"ACCOUNTANT".equals(normalized) && !"ADMIN".equals(normalized)) {
            throw new AppException(ErrorCode.INVALID_STAFF_ROLE);
        }
        return normalized;
    }

    private UserResponseDto mapToDto(User u) {
        return UserResponseDto.builder()
                .id(u.getId())
                .publicId(u.getPublicId())
                .googleId(u.getGoogleId())
                .email(u.getEmail())
                .name(u.getName())
                .avatarUrl(u.getAvatarUrl())
                .phone(u.getPhone())
                .address(u.getAddress())
                .points(u.getPoints())
                .role(u.getRole())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
