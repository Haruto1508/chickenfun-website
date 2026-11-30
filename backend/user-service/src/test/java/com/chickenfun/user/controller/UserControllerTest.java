package com.chickenfun.user.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.user.dto.SendOtpRequestDto;
import com.chickenfun.user.dto.SendOtpResponseDto;
import com.chickenfun.user.dto.UserResponseDto;
import com.chickenfun.user.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * =============================================================================
 * 🍗 CHICKENFUN - UNIT TEST CHO USER CONTROLLER
 * =============================================================================
 */
@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    private UserResponseDto mockUser;

    @BeforeEach
    void setUp() {
        mockUser = UserResponseDto.builder()
                .id(1L)
                .publicId("usr_an_01")
                .name("Nguyen Van An")
                .phone("0912345678")
                .email("an@gmail.com")
                .points(15000)
                .role("CUSTOMER")
                .build();
    }

    @Test
    @DisplayName("1. POST /api/v1/users/auth/otp/send gửi mã OTP và trả về ApiResponse")
    void testSendOtp() {
        SendOtpRequestDto req = SendOtpRequestDto.builder()
                .phone("0912345678")
                .build();

        SendOtpResponseDto resDto = SendOtpResponseDto.builder()
                .phone("0912345678")
                .message("OTP sent")
                .cooldownSeconds(60)
                .build();

        when(userService.sendOtp(req)).thenReturn(resDto);

        ResponseEntity<ApiResponse<SendOtpResponseDto>> response = userController.sendOtp(req);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(200, response.getBody().getStatus());
        assertEquals("Gửi mã OTP thành công", response.getBody().getMessage());
        verify(userService, times(1)).sendOtp(req);
    }

    @Test
    @DisplayName("2. GET /api/v1/users/{publicId} trả về ApiResponse<UserResponseDto>")
    void testGetUserByPublicId() {
        when(userService.getUserByPublicId("usr_an_01")).thenReturn(mockUser);

        ResponseEntity<ApiResponse<UserResponseDto>> response = userController.getUserByPublicId("usr_an_01");

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("usr_an_01", response.getBody().getData().getPublicId());
        verify(userService, times(1)).getUserByPublicId("usr_an_01");
    }
}
