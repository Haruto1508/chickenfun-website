package com.chickenfun.user.service.impl;

import com.chickenfun.user.dto.*;
import com.chickenfun.user.entity.User;
import com.chickenfun.user.exception.AppException;
import com.chickenfun.user.exception.ErrorCode;
import com.chickenfun.user.repository.UserRepository;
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
        if (request.getEmail() == null || request.getEmail().trim().isBlank()) {
            throw new AppException(ErrorCode.USER_EMAIL_REQUIRED);
        }

        String email = request.getEmail().trim().toLowerCase();
        Optional<User> existing = userRepository.findByEmailIgnoreCase(email);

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
                user.setName(request.getName());
            }
            if (request.getAvatarUrl() != null && !request.getAvatarUrl().isBlank()) {
                user.setAvatarUrl(request.getAvatarUrl());
            }
            if (request.getGoogleId() != null) {
                user.setGoogleId(request.getGoogleId());
            }
            user = userRepository.save(user);
        } else {
            String usernamePart = email.split("@")[0].replaceAll("[^a-zA-Z0-9]", "");
            String suffix = UUID.randomUUID().toString().substring(0, 4);
            String publicId = "usr_" + usernamePart + "_" + suffix;

            user = User.builder()
                    .publicId(publicId)
                    .email(email)
                    .name(request.getName() != null && !request.getName().isBlank() ? request.getName() : usernamePart)
                    .avatarUrl(request.getAvatarUrl() != null ? request.getAvatarUrl() : "https://api.dicebear.com/7.x/bottts/svg?seed=" + usernamePart)
                    .googleId(request.getGoogleId())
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

    private UserResponseDto mapToDto(User u) {
        return UserResponseDto.builder()
                .id(u.getId())
                .publicId(u.getPublicId())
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
