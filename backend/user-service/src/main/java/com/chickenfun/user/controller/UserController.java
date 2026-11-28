package com.chickenfun.user.controller;

import com.chickenfun.user.dto.*;
import com.chickenfun.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/auth/google")
    @PreAuthorize("permitAll()")
    public ResponseEntity<UserResponseDto> loginWithGoogle(@Valid @RequestBody GoogleAuthRequestDto request) {
        return ResponseEntity.ok(userService.loginWithGoogle(request));
    }

    @PostMapping("/auth/otp/send")
    @PreAuthorize("permitAll()")
    public ResponseEntity<SendOtpResponseDto> sendOtp(@Valid @RequestBody SendOtpRequestDto request) {
        return ResponseEntity.ok(userService.sendOtp(request));
    }

    @PostMapping("/auth/otp/verify")
    @PreAuthorize("permitAll()")
    public ResponseEntity<UserResponseDto> verifyOtpAndLoginOrRegister(@Valid @RequestBody VerifyOtpRequestDto request) {
        return ResponseEntity.ok(userService.verifyOtpAndLoginOrRegister(request));
    }

    @GetMapping("/search")
    @PreAuthorize("permitAll()")
    public ResponseEntity<java.util.List<UserResponseDto>> searchUsers(@RequestParam(required = false, defaultValue = "") String q) {
        return ResponseEntity.ok(userService.searchUsers(q));
    }

    @GetMapping("/{publicId}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<UserResponseDto> getUserByPublicId(@PathVariable String publicId) {
        return ResponseEntity.ok(userService.getUserByPublicId(publicId));
    }

    @GetMapping("/by-email")
    @PreAuthorize("permitAll()")
    public ResponseEntity<UserResponseDto> getUserByEmail(@RequestParam String email) {
        return ResponseEntity.ok(userService.getUserByEmail(email));
    }

    @PostMapping("/{publicId}/points")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'SELLER', 'ADMIN')")
    public ResponseEntity<UserResponseDto> updatePoints(
            @PathVariable String publicId,
            @Valid @RequestBody UpdatePointsRequestDto request) {
        return ResponseEntity.ok(userService.updatePoints(publicId, request));
    }

    @PutMapping("/{publicId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<UserResponseDto> updateProfile(
            @PathVariable String publicId,
            @RequestBody UserResponseDto updateRequest) {
        return ResponseEntity.ok(userService.updateProfile(publicId, updateRequest));
    }
}
