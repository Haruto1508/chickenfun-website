package com.chickenfun.user.service;

import com.chickenfun.user.dto.*;

public interface UserService {
    UserResponseDto loginWithGoogle(GoogleAuthRequestDto request);
    UserResponseDto loginWithPassword(StaffLoginRequestDto request);
    SendOtpResponseDto sendOtp(SendOtpRequestDto request);
    UserResponseDto verifyOtpAndLoginOrRegister(VerifyOtpRequestDto request);
    UserResponseDto getUserByPublicId(String publicId);
    UserResponseDto getUserByEmail(String email);
    java.util.List<UserResponseDto> searchUsers(String query);
    UserResponseDto updatePoints(String publicId, UpdatePointsRequestDto request);
    UserResponseDto updateProfile(String publicId, UserResponseDto updateRequest);
    java.util.List<UserResponseDto> listStaffAccounts();
    UserResponseDto createStaffAccount(CreateStaffAccountRequestDto request);
    UserResponseDto updateStaffRole(String publicId, UpdateStaffRoleRequestDto request);
}
