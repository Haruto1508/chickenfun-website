package com.chickenfun.voucher.service.impl;

import com.chickenfun.common.dto.PageResponse;
import com.chickenfun.voucher.client.UserServiceClient;
import com.chickenfun.voucher.dto.*;
import com.chickenfun.voucher.entity.Voucher;
import com.chickenfun.voucher.exception.AppException;
import com.chickenfun.voucher.exception.ErrorCode;
import com.chickenfun.voucher.repository.VoucherRepository;
import com.chickenfun.voucher.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class VoucherServiceImpl implements VoucherService {

    private final VoucherRepository voucherRepository;
    private final UserServiceClient userServiceClient;

    @Override
    @Transactional(readOnly = true)
    public List<VoucherResponseDto> getActiveVouchers() {
        return voucherRepository.findByIsActiveTrueOrderByPointsCostAsc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Object getActiveVouchers(Integer page, Integer size) {
        if (page != null && size != null) {
            return getActiveVouchersPaged(page, size);
        }
        return getActiveVouchers();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<VoucherResponseDto> getActiveVouchersPaged(int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        return getActiveVouchersPaged(pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<VoucherResponseDto> getActiveVouchersPaged(Pageable pageable) {
        Page<Voucher> voucherPage = voucherRepository.findByIsActiveTrueOrderByPointsCostAsc(pageable);
        return PageResponse.of(voucherPage.map(this::mapToDto));
    }

    @Override
    @Transactional(readOnly = true)
    public List<VoucherResponseDto> getAllVouchers() {
        return voucherRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Object getAllVouchers(Integer page, Integer size) {
        if (page != null && size != null) {
            return getAllVouchersPaged(page, size);
        }
        return getAllVouchers();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<VoucherResponseDto> getAllVouchersPaged(int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        return getAllVouchersPaged(pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<VoucherResponseDto> getAllVouchersPaged(Pageable pageable) {
        Page<Voucher> voucherPage = voucherRepository.findAllByOrderByCreatedAtDesc(pageable);
        return PageResponse.of(voucherPage.map(this::mapToDto));
    }

    @Override
    @Transactional(readOnly = true)
    public VoucherResponseDto getVoucherByCode(String code) {
        return voucherRepository.findByCodeIgnoreCase(code)
                .map(this::mapToDto)
                .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_FOUND, "Mã voucher '" + code + "' không tồn tại"));
    }

    @Override
    @Transactional(readOnly = true)
    public ValidateVoucherResponseDto validateVoucher(ValidateVoucherRequestDto request) {
        if (request.getCode() == null || request.getCode().trim().isBlank()) {
            ErrorCode err = ErrorCode.VOUCHER_CODE_EMPTY;
            return ValidateVoucherResponseDto.builder()
                    .valid(false)
                    .errorCode(err.getCode())
                    .messageKey(err.getMessageKey())
                    .message(err.getDefaultMessage())
                    .discountAmount(BigDecimal.ZERO)
                    .build();
        }

        if (request.getSubtotal() == null || request.getSubtotal().compareTo(BigDecimal.ZERO) <= 0) {
            ErrorCode err = ErrorCode.VOUCHER_SUBTOTAL_INVALID;
            return ValidateVoucherResponseDto.builder()
                    .valid(false)
                    .errorCode(err.getCode())
                    .messageKey(err.getMessageKey())
                    .message(err.getDefaultMessage())
                    .discountAmount(BigDecimal.ZERO)
                    .build();
        }

        Optional<Voucher> opt = voucherRepository.findByCodeIgnoreCase(request.getCode().trim());
        if (opt.isEmpty()) {
            ErrorCode err = ErrorCode.VOUCHER_NOT_FOUND;
            return ValidateVoucherResponseDto.builder()
                    .valid(false)
                    .errorCode(err.getCode())
                    .messageKey(err.getMessageKey())
                    .message("Mã giảm giá '" + request.getCode().trim() + "' không tồn tại trên hệ thống")
                    .discountAmount(BigDecimal.ZERO)
                    .build();
        }

        Voucher voucher = opt.get();

        if (!Boolean.TRUE.equals(voucher.getIsActive())) {
            ErrorCode err = ErrorCode.VOUCHER_INACTIVE;
            return ValidateVoucherResponseDto.builder()
                    .valid(false)
                    .errorCode(err.getCode())
                    .messageKey(err.getMessageKey())
                    .message("Mã giảm giá '" + voucher.getCode() + "' hiện đang tạm ngừng hoạt động")
                    .discountAmount(BigDecimal.ZERO)
                    .build();
        }

        if (voucher.getExpiresAt() != null && voucher.getExpiresAt().isBefore(OffsetDateTime.now())) {
            ErrorCode err = ErrorCode.VOUCHER_EXPIRED;
            return ValidateVoucherResponseDto.builder()
                    .valid(false)
                    .errorCode(err.getCode())
                    .messageKey(err.getMessageKey())
                    .message("Mã giảm giá '" + voucher.getCode() + "' đã quá hạn sử dụng")
                    .discountAmount(BigDecimal.ZERO)
                    .build();
        }

        if (voucher.getMinOrderAmount() != null && request.getSubtotal().compareTo(voucher.getMinOrderAmount()) < 0) {
            ErrorCode err = ErrorCode.VOUCHER_MIN_ORDER_NOT_MET;
            return ValidateVoucherResponseDto.builder()
                    .valid(false)
                    .errorCode(err.getCode())
                    .messageKey(err.getMessageKey())
                    .message("Đơn hàng chưa đạt giá trị tối thiểu " + voucher.getMinOrderAmount().longValue() + "đ để áp dụng voucher này")
                    .discountAmount(BigDecimal.ZERO)
                    .build();
        }

        BigDecimal discount = BigDecimal.ZERO;
        if ("PERCENT".equalsIgnoreCase(voucher.getDiscountType())) {
            BigDecimal rawDiscount = request.getSubtotal()
                    .multiply(voucher.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
            if (voucher.getMaxDiscount() != null && rawDiscount.compareTo(voucher.getMaxDiscount()) > 0) {
                discount = voucher.getMaxDiscount();
            } else {
                discount = rawDiscount;
            }
        } else {
            discount = voucher.getDiscountValue();
            if (discount.compareTo(request.getSubtotal()) > 0) {
                discount = request.getSubtotal();
            }
        }

        return ValidateVoucherResponseDto.builder()
                .valid(true)
                .errorCode(ErrorCode.SUCCESS.getCode())
                .messageKey(ErrorCode.SUCCESS.getMessageKey())
                .message("Áp dụng mã giảm giá " + voucher.getCode() + " thành công!")
                .voucher(mapToDto(voucher))
                .discountAmount(discount)
                .build();
    }

    @Override
    public Map<String, Object> redeemVoucher(String code, RedeemVoucherRequestDto request) {
        if (code == null || code.trim().isBlank()) {
            throw new AppException(ErrorCode.VOUCHER_CODE_EMPTY);
        }
        if (request.getUserPublicId() == null || request.getUserPublicId().trim().isBlank()) {
            throw new AppException(ErrorCode.VOUCHER_USER_REQUIRED);
        }

        Optional<Voucher> opt = voucherRepository.findByCodeIgnoreCase(code.trim());
        if (opt.isEmpty()) {
            throw new AppException(ErrorCode.VOUCHER_NOT_FOUND, "Mã voucher '" + code.trim() + "' không tồn tại");
        }

        Voucher voucher = opt.get();
        if (!Boolean.TRUE.equals(voucher.getIsActive())) {
            throw new AppException(ErrorCode.VOUCHER_INACTIVE);
        }

        if (voucher.getExpiresAt() != null && voucher.getExpiresAt().isBefore(OffsetDateTime.now())) {
            throw new AppException(ErrorCode.VOUCHER_EXPIRED);
        }

        if (voucher.getPointsCost() <= 0) {
            return Map.of(
                    "success", true,
                    "errorCode", ErrorCode.SUCCESS.getCode(),
                    "messageKey", "voucher.freeVoucher",
                    "message", "Mã voucher hoàn toàn miễn phí, có thể áp dụng trực tiếp!",
                    "voucher", mapToDto(voucher)
            );
        }

        try {
            Map<String, Object> body = Map.of(
                    "pointsDelta", -voucher.getPointsCost(),
                    "reason", "Đổi voucher: " + voucher.getCode()
            );
            userServiceClient.updatePoints(request.getUserPublicId(), body);
        } catch (Exception e) {
            throw new AppException(ErrorCode.VOUCHER_POINTS_NOT_ENOUGH);
        }

        return Map.of(
                "success", true,
                "errorCode", ErrorCode.SUCCESS.getCode(),
                "messageKey", "voucher.redeemSuccess",
                "message", "Đổi mã giảm giá " + voucher.getCode() + " thành công!",
                "voucher", mapToDto(voucher)
        );
    }

    @Override
    public VoucherResponseDto createVoucher(VoucherResponseDto dto) {
        String randomSuffix = UUID.randomUUID().toString().substring(0, 4);
        Voucher voucher = Voucher.builder()
                .publicId("vch_" + dto.getCode().toLowerCase() + "_" + randomSuffix)
                .code(dto.getCode().toUpperCase().trim())
                .titleVi(dto.getTitle() != null ? dto.getTitle().getVi() : "")
                .titleEn(dto.getTitle() != null ? dto.getTitle().getEn() : "")
                .titleKo(dto.getTitle() != null ? dto.getTitle().getKo() : "")
                .descriptionVi(dto.getDescription() != null ? dto.getDescription().getVi() : "")
                .descriptionEn(dto.getDescription() != null ? dto.getDescription().getEn() : "")
                .descriptionKo(dto.getDescription() != null ? dto.getDescription().getKo() : "")
                .discountType(dto.getDiscountType() != null ? dto.getDiscountType() : "PERCENT")
                .discountValue(dto.getDiscountValue() != null ? dto.getDiscountValue() : BigDecimal.ZERO)
                .minOrderAmount(dto.getMinOrderAmount() != null ? dto.getMinOrderAmount() : BigDecimal.ZERO)
                .maxDiscount(dto.getMaxDiscount())
                .pointsCost(dto.getPointsCost() != null ? dto.getPointsCost() : 0)
                .isActive(dto.getIsActive() != null ? dto.getIsActive() : true)
                .expiresAt(dto.getExpiresAt() != null ? dto.getExpiresAt() : OffsetDateTime.now().plusMonths(6))
                .createdAt(OffsetDateTime.now())
                .build();

        Voucher saved = voucherRepository.save(voucher);
        return mapToDto(saved);
    }

    @Override
    public VoucherResponseDto toggleActive(Long id) {
        Voucher v = voucherRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.VOUCHER_NOT_FOUND, "Không tìm thấy voucher với id: " + id));
        v.setIsActive(!Boolean.TRUE.equals(v.getIsActive()));
        return mapToDto(voucherRepository.save(v));
    }

    private VoucherResponseDto mapToDto(Voucher v) {
        return VoucherResponseDto.builder()
                .id(v.getId())
                .publicId(v.getPublicId())
                .code(v.getCode())
                .title(MultiLangTextDto.builder()
                        .vi(v.getTitleVi())
                        .en(v.getTitleEn())
                        .ko(v.getTitleKo())
                        .build())
                .description(MultiLangTextDto.builder()
                        .vi(v.getDescriptionVi())
                        .en(v.getDescriptionEn())
                        .ko(v.getDescriptionKo())
                        .build())
                .discountType(v.getDiscountType())
                .discountValue(v.getDiscountValue())
                .minOrderAmount(v.getMinOrderAmount())
                .maxDiscount(v.getMaxDiscount())
                .pointsCost(v.getPointsCost())
                .isActive(v.getIsActive())
                .expiresAt(v.getExpiresAt())
                .createdAt(v.getCreatedAt())
                .build();
    }
}
