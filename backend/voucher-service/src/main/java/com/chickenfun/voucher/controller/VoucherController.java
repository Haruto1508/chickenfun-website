package com.chickenfun.voucher.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.common.dto.PageResponse;
import com.chickenfun.voucher.dto.*;
import com.chickenfun.voucher.service.VoucherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/vouchers")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    @GetMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<Object>> getActiveVouchers(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.getActiveVouchers(page, size)));
    }

    @GetMapping("/paged")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<PageResponse<VoucherResponseDto>>> getActiveVouchersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.getActiveVouchersPaged(page, size)));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Object>> getAllVouchers(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.getAllVouchers(page, size)));
    }

    @GetMapping("/all/paged")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<VoucherResponseDto>>> getAllVouchersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.getAllVouchersPaged(page, size)));
    }

    @GetMapping("/{code}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<VoucherResponseDto>> getVoucherByCode(@PathVariable String code) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.getVoucherByCode(code)));
    }

    @PostMapping("/validate")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<ValidateVoucherResponseDto>> validateVoucher(@Valid @RequestBody ValidateVoucherRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.validateVoucher(request)));
    }

    @PostMapping("/{code}/redeem")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> redeemVoucher(
            @PathVariable String code,
            @Valid @RequestBody RedeemVoucherRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.redeemVoucher(code, request), "Đổi voucher thành công"));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<VoucherResponseDto>> createVoucher(@RequestBody VoucherResponseDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(voucherService.createVoucher(dto), "Tạo voucher thành công"));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<VoucherResponseDto>> toggleActive(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.toggleActive(id), "Cập nhật trạng thái voucher thành công"));
    }
}
