package com.chickenfun.voucher.service;

import com.chickenfun.voucher.dto.RedeemVoucherRequestDto;
import com.chickenfun.voucher.dto.ValidateVoucherRequestDto;
import com.chickenfun.voucher.dto.ValidateVoucherResponseDto;
import com.chickenfun.voucher.dto.VoucherResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface VoucherService {
    List<VoucherResponseDto> getActiveVouchers();
    Page<VoucherResponseDto> getActiveVouchersPaged(Pageable pageable);
    List<VoucherResponseDto> getAllVouchers();
    Page<VoucherResponseDto> getAllVouchersPaged(Pageable pageable);
    VoucherResponseDto getVoucherByCode(String code);
    ValidateVoucherResponseDto validateVoucher(ValidateVoucherRequestDto request);
    Map<String, Object> redeemVoucher(String code, RedeemVoucherRequestDto request);
    VoucherResponseDto createVoucher(VoucherResponseDto dto);
    VoucherResponseDto toggleActive(Long id);
}
