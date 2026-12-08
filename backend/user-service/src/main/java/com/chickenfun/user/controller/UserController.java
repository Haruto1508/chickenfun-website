package com.chickenfun.user.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.user.dto.*;
import com.chickenfun.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/auth/google")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<UserResponseDto>> loginWithGoogle(@Valid @RequestBody GoogleAuthRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.loginWithGoogle(request), "Đăng nhập Google thành công"));
    }

    @PostMapping("/auth/login")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<UserResponseDto>> loginWithPassword(@Valid @RequestBody StaffLoginRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.loginWithPassword(request), "Đăng nhập phân hệ thành công"));
    }

    @PostMapping("/auth/otp/send")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<SendOtpResponseDto>> sendOtp(@Valid @RequestBody SendOtpRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.sendOtp(request), "Gửi mã OTP thành công"));
    }

    @PostMapping("/auth/otp/verify")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<UserResponseDto>> verifyOtpAndLoginOrRegister(@Valid @RequestBody VerifyOtpRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.verifyOtpAndLoginOrRegister(request), "Xác thực OTP thành công"));
    }

    @GetMapping("/search")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<List<UserResponseDto>>> searchUsers(@RequestParam(required = false, defaultValue = "") String q) {
        return ResponseEntity.ok(ApiResponse.ok(userService.searchUsers(q)));
    }

    @GetMapping("/{publicId}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<UserResponseDto>> getUserByPublicId(@PathVariable String publicId) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUserByPublicId(publicId)));
    }

    @GetMapping("/by-email")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<UserResponseDto>> getUserByEmail(@RequestParam String email) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUserByEmail(email)));
    }

    @PostMapping("/{publicId}/points")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserResponseDto>> updatePoints(
            @PathVariable String publicId,
            @Valid @RequestBody UpdatePointsRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.updatePoints(publicId, request), "Cập nhật điểm thành công"));
    }

    @PutMapping("/{publicId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserResponseDto>> updateProfile(
            @PathVariable String publicId,
            @RequestBody UserResponseDto updateRequest) {
        return ResponseEntity.ok(ApiResponse.ok(userService.updateProfile(publicId, updateRequest), "Cập nhật thông tin thành công"));
    }

    @GetMapping("/admin/staff")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponseDto>>> listStaffAccounts() {
        return ResponseEntity.ok(ApiResponse.ok(userService.listStaffAccounts(), "Lấy danh sách tài khoản phân hệ thành công"));
    }

    @PostMapping("/admin/staff")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponseDto>> createStaffAccount(
            @Valid @RequestBody CreateStaffAccountRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.createStaffAccount(request), "Tạo tài khoản và cấp quyền thành công"));
    }

    @PatchMapping("/admin/staff/{publicId}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponseDto>> updateStaffRole(
            @PathVariable String publicId,
            @Valid @RequestBody UpdateStaffRoleRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(userService.updateStaffRole(publicId, request), "Cập nhật quyền phân hệ thành công"));
    }
}
