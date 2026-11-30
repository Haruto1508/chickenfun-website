package com.chickenfun.voucher.service;

import com.chickenfun.common.dto.PageResponse;
import com.chickenfun.voucher.dto.*;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface VoucherService {
    List<VoucherResponseDto> getActiveVouchers();
    Object getActiveVouchers(Integer page, Integer size);
    PageResponse<VoucherResponseDto> getActiveVouchersPaged(int page, int size);
    PageResponse<VoucherResponseDto> getActiveVouchersPaged(Pageable pageable);
    List<VoucherResponseDto> getAllVouchers();
    Object getAllVouchers(Integer page, Integer size);
    PageResponse<VoucherResponseDto> getAllVouchersPaged(int page, int size);
    PageResponse<VoucherResponseDto> getAllVouchersPaged(Pageable pageable);
    VoucherResponseDto getVoucherByCode(String code);
    ValidateVoucherResponseDto validateVoucher(ValidateVoucherRequestDto request);
    Map<String, Object> redeemVoucher(String code, RedeemVoucherRequestDto request);
    VoucherResponseDto createVoucher(VoucherResponseDto dto);
    VoucherResponseDto toggleActive(Long id);
}
