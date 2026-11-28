package com.chickenfun.voucher.service;

import com.chickenfun.voucher.dto.RedeemVoucherRequestDto;
import com.chickenfun.voucher.dto.ValidateVoucherRequestDto;
import com.chickenfun.voucher.dto.ValidateVoucherResponseDto;
import com.chickenfun.voucher.dto.VoucherResponseDto;

import java.util.List;
import java.util.Map;

public interface VoucherService {
    List<VoucherResponseDto> getActiveVouchers();
    List<VoucherResponseDto> getAllVouchers();
    VoucherResponseDto getVoucherByCode(String code);
    ValidateVoucherResponseDto validateVoucher(ValidateVoucherRequestDto request);
    Map<String, Object> redeemVoucher(String code, RedeemVoucherRequestDto request);
    VoucherResponseDto createVoucher(VoucherResponseDto dto);
    VoucherResponseDto toggleActive(Long id);
}
