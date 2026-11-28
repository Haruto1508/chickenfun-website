package com.chickenfun.voucher.service;

import com.chickenfun.voucher.dto.*;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface VoucherService {
    List<VoucherResponseDto> getActiveVouchers();
    PageResponse<VoucherResponseDto> getActiveVouchersPaged(Pageable pageable);
    List<VoucherResponseDto> getAllVouchers();
    PageResponse<VoucherResponseDto> getAllVouchersPaged(Pageable pageable);
    VoucherResponseDto getVoucherByCode(String code);
    ValidateVoucherResponseDto validateVoucher(ValidateVoucherRequestDto request);
    Map<String, Object> redeemVoucher(String code, RedeemVoucherRequestDto request);
    VoucherResponseDto createVoucher(VoucherResponseDto dto);
    VoucherResponseDto toggleActive(Long id);
}
