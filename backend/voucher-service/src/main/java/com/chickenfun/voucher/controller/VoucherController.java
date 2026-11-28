package com.chickenfun.voucher.controller;

import com.chickenfun.voucher.dto.*;
import com.chickenfun.voucher.service.VoucherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/vouchers")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    @GetMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<?> getActiveVouchers(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        if (page != null && size != null) {
            Pageable pageable = PageRequest.of(page, size);
            return ResponseEntity.ok(voucherService.getActiveVouchersPaged(pageable));
        }
        return ResponseEntity.ok(voucherService.getActiveVouchers());
    }

    @GetMapping("/paged")
    @PreAuthorize("permitAll()")
    public ResponseEntity<PageResponse<VoucherResponseDto>> getActiveVouchersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(voucherService.getActiveVouchersPaged(pageable));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllVouchers(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        if (page != null && size != null) {
            Pageable pageable = PageRequest.of(page, size);
            return ResponseEntity.ok(voucherService.getAllVouchersPaged(pageable));
        }
        return ResponseEntity.ok(voucherService.getAllVouchers());
    }

    @GetMapping("/all/paged")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PageResponse<VoucherResponseDto>> getAllVouchersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(voucherService.getAllVouchersPaged(pageable));
    }

    @GetMapping("/{code}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<VoucherResponseDto> getVoucherByCode(@PathVariable String code) {
        return ResponseEntity.ok(voucherService.getVoucherByCode(code));
    }

    @PostMapping("/validate")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ValidateVoucherResponseDto> validateVoucher(@Valid @RequestBody ValidateVoucherRequestDto request) {
        return ResponseEntity.ok(voucherService.validateVoucher(request));
    }

    @PostMapping("/{code}/redeem")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> redeemVoucher(
            @PathVariable String code,
            @Valid @RequestBody RedeemVoucherRequestDto request) {
        return ResponseEntity.ok(voucherService.redeemVoucher(code, request));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VoucherResponseDto> createVoucher(@RequestBody VoucherResponseDto dto) {
        return ResponseEntity.ok(voucherService.createVoucher(dto));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VoucherResponseDto> toggleActive(@PathVariable Long id) {
        return ResponseEntity.ok(voucherService.toggleActive(id));
    }
}
