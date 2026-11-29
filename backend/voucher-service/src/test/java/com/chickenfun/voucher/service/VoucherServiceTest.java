package com.chickenfun.voucher.service;

import com.chickenfun.voucher.client.UserServiceClient;
import com.chickenfun.voucher.dto.RedeemVoucherRequestDto;
import com.chickenfun.voucher.dto.ValidateVoucherRequestDto;
import com.chickenfun.voucher.dto.ValidateVoucherResponseDto;
import com.chickenfun.voucher.entity.Voucher;
import com.chickenfun.voucher.exception.AppException;
import com.chickenfun.voucher.exception.ErrorCode;
import com.chickenfun.voucher.repository.VoucherRepository;
import com.chickenfun.voucher.service.impl.VoucherServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import com.chickenfun.voucher.dto.VoucherResponseDto;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * ==============================================================================
 * 🍗 CHICKENFUN - UNIT TEST CHO VOUCHER SERVICE VỚI MOCKITO & OPENFEIGN
 * ==============================================================================
 * Mục đích:
 * 1. Kiểm tra logic tính toán giảm giá voucher (% có trần tối đa, số tiền cố định).
 * 2. Kiểm tra các ràng buộc: giá trị đơn tối thiểu (minOrderAmount), hạn dùng, kích hoạt.
 * 3. Giả lập (Mock) giao tiếp giữa các Microservice thông qua OpenFeign (UserServiceClient)
 *    khi khách hàng thực hiện đổi voucher bằng điểm tích lũy.
 * ==============================================================================
 */
@ExtendWith(MockitoExtension.class) // Kích hoạt Mockito để tự động khởi tạo các @Mock
class VoucherServiceTest {

    // @Mock: Tạo ra đối tượng giả lập (mock object) của VoucherRepository (không cần kết nối DB thật)
    @Mock
    private VoucherRepository voucherRepository;

    // @Mock: Tạo ra đối tượng giả lập của OpenFeign Client UserServiceClient (không cần chạy User Service thật)
    @Mock
    private UserServiceClient userServiceClient;

    // @InjectMocks: Khởi tạo VoucherServiceImpl và tự động "tiêm" các mock ở trên vào constructor của nó
    @InjectMocks
    private VoucherServiceImpl voucherService;

    private Voucher percentVoucher;
    private Voucher fixedVoucher;
    private Voucher pointsVoucher;

    /**
     * Phương thức chạy trước mỗi bài test (@BeforeEach) để chuẩn bị sẵn dữ liệu mẫu.
     */
    @BeforeEach
    void setUp() {
        // Voucher 1: Giảm 20% tối đa 40.000đ cho đơn từ 120.000đ (Miễn phí 0 điểm)
        percentVoucher = Voucher.builder()
                .id(1L)
                .publicId("vch_welcome_20")
                .code("WELCOME20")
                .titleVi("Giảm 20% Cho Khách Hàng Mới")
                .discountType("PERCENT")
                .discountValue(BigDecimal.valueOf(20))
                .minOrderAmount(BigDecimal.valueOf(120000))
                .maxDiscount(BigDecimal.valueOf(40000))
                .pointsCost(0) // 0 điểm = miễn phí đổi
                .isActive(true)
                .expiresAt(OffsetDateTime.now().plusDays(30))
                .build();

        // Voucher 2: Giảm cố định 50.000đ cho đơn từ 180.000đ
        fixedVoucher = Voucher.builder()
                .id(2L)
                .publicId("vch_chicken_50k")
                .code("CHICKEN50K")
                .titleVi("Giảm Cố Định 50k")
                .discountType("FIXED")
                .discountValue(BigDecimal.valueOf(50000))
                .minOrderAmount(BigDecimal.valueOf(180000))
                .pointsCost(0)
                .isActive(true)
                .expiresAt(OffsetDateTime.now().plusDays(30))
                .build();

        // Voucher 3: Đổi bằng 5.000 điểm tích lũy (Cần gọi OpenFeign sang User Service)
        pointsVoucher = Voucher.builder()
                .id(3L)
                .publicId("vch_loyalty_50k")
                .code("POINTS50K")
                .titleVi("Đổi Voucher Bằng 5.000 Điểm")
                .discountType("FIXED")
                .discountValue(BigDecimal.valueOf(50000))
                .minOrderAmount(BigDecimal.valueOf(150000))
                .pointsCost(5000) // Cần 5.000 điểm tích lũy để đổi
                .isActive(true)
                .expiresAt(OffsetDateTime.now().plusDays(30))
                .build();
    }

    // ==============================================================================
    // PHẦN 1: TEST TÍNH TOÁN GIẢM GIÁ (VALIDATE VOUCHER)
    // ==============================================================================

    @Test
    @DisplayName("1. Giảm giá phần trăm có giới hạn mức giảm tối đa (Max Discount Cap)")
    void testValidateVoucher_PercentWithCap() {
        // [ARRANGE - Chuẩn bị]: Khi hàm findByCodeIgnoreCase("WELCOME20") được gọi, trả về percentVoucher
        when(voucherRepository.findByCodeIgnoreCase("WELCOME20")).thenReturn(Optional.of(percentVoucher));

        // Đơn hàng 300.000đ -> Giảm 20% = 60.000đ (nhưng bị chặn trần maxDiscount 40.000đ)
        ValidateVoucherRequestDto req = ValidateVoucherRequestDto.builder()
                .code("WELCOME20")
                .subtotal(BigDecimal.valueOf(300000))
                .build();

        // [ACT - Thực thi]: Gọi service
        ValidateVoucherResponseDto res = voucherService.validateVoucher(req);

        // [ASSERT - Khẳng định]: Kết quả phải hợp lệ và mức giảm đúng bằng trần 40.000đ
        assertTrue(res.isValid(), "Voucher phải hợp lệ");
        assertEquals(BigDecimal.valueOf(40000), res.getDiscountAmount(), "Mức giảm phải bị chặn trần ở 40.000đ");
    }

    @Test
    @DisplayName("2. Giảm giá phần trăm khi chưa chạm mức trần")
    void testValidateVoucher_PercentBelowCap() {
        // [ARRANGE]: Giả lập repository trả về voucher
        when(voucherRepository.findByCodeIgnoreCase("WELCOME20")).thenReturn(Optional.of(percentVoucher));

        // Đơn hàng 150.000đ -> 20% = 30.000đ (< trần 40.000đ) -> Giảm đúng 30.000đ
        ValidateVoucherRequestDto req = ValidateVoucherRequestDto.builder()
                .code("WELCOME20")
                .subtotal(BigDecimal.valueOf(150000))
                .build();

        // [ACT]: Thực thi
        ValidateVoucherResponseDto res = voucherService.validateVoucher(req);

        // [ASSERT]: Mức giảm phải là 30.000đ
        assertTrue(res.isValid());
        assertEquals(BigDecimal.valueOf(30000), res.getDiscountAmount(), "Mức giảm phải là 30.000đ");
    }

    @Test
    @DisplayName("3. Giảm giá số tiền cố định (Fixed Discount)")
    void testValidateVoucher_FixedDiscount() {
        // [ARRANGE]: Giả lập tìm voucher CHICKEN50K
        when(voucherRepository.findByCodeIgnoreCase("CHICKEN50K")).thenReturn(Optional.of(fixedVoucher));

        ValidateVoucherRequestDto req = ValidateVoucherRequestDto.builder()
                .code("CHICKEN50K")
                .subtotal(BigDecimal.valueOf(200000))
                .build();

        // [ACT]: Thực thi
        ValidateVoucherResponseDto res = voucherService.validateVoucher(req);

        // [ASSERT]: Mức giảm phải là 50.000đ cố định
        assertTrue(res.isValid());
        assertEquals(BigDecimal.valueOf(50000), res.getDiscountAmount(), "Mức giảm cố định phải là 50.000đ");
    }

    @Test
    @DisplayName("4. Từ chối khi đơn hàng chưa đạt giá trị tối thiểu (minOrderAmount)")
    void testValidateVoucher_MinOrderNotMet() {
        when(voucherRepository.findByCodeIgnoreCase("WELCOME20")).thenReturn(Optional.of(percentVoucher));

        // Đơn 100.000đ (nhỏ hơn mức yêu cầu 120.000đ)
        ValidateVoucherRequestDto req = ValidateVoucherRequestDto.builder()
                .code("WELCOME20")
                .subtotal(BigDecimal.valueOf(100000))
                .build();

        // [ACT]: Thực thi
        ValidateVoucherResponseDto res = voucherService.validateVoucher(req);

        // [ASSERT]: Phải báo không hợp lệ và mức giảm = 0
        assertFalse(res.isValid(), "Voucher không được chấp nhận khi chưa đủ min order");
        assertEquals(BigDecimal.ZERO, res.getDiscountAmount());
        assertTrue(res.getMessage().contains("tối thiểu"));
    }

    @Test
    @DisplayName("5. Từ chối khi mã voucher đã hết hạn sử dụng")
    void testValidateVoucher_Expired() {
        // Đặt ngày hết hạn là ngày hôm qua
        percentVoucher.setExpiresAt(OffsetDateTime.now().minusDays(1));
        when(voucherRepository.findByCodeIgnoreCase("WELCOME20")).thenReturn(Optional.of(percentVoucher));

        ValidateVoucherRequestDto req = ValidateVoucherRequestDto.builder()
                .code("WELCOME20")
                .subtotal(BigDecimal.valueOf(200000))
                .build();

        ValidateVoucherResponseDto res = voucherService.validateVoucher(req);

        assertFalse(res.isValid(), "Voucher quá hạn phải bị từ chối");
        assertTrue(res.getMessage().contains("quá hạn"));
    }

    @Test
    @DisplayName("6. Từ chối khi mã voucher đang bị khóa (isActive = false)")
    void testValidateVoucher_Inactive() {
        percentVoucher.setIsActive(false);
        when(voucherRepository.findByCodeIgnoreCase("WELCOME20")).thenReturn(Optional.of(percentVoucher));

        ValidateVoucherRequestDto req = ValidateVoucherRequestDto.builder()
                .code("WELCOME20")
                .subtotal(BigDecimal.valueOf(200000))
                .build();

        ValidateVoucherResponseDto res = voucherService.validateVoucher(req);

        assertFalse(res.isValid(), "Voucher bị vô hiệu hóa phải bị từ chối");
        assertTrue(res.getMessage().contains("tạm ngừng"));
    }

    // ==============================================================================
    // PHẦN 2: TEST ĐỔI VOUCHER VÀ GIAO TIẾP OPENFEIGN GIỮA CÁC SERVICE
    // ==============================================================================

    @Test
    @DisplayName("7. Đổi voucher miễn phí (pointsCost = 0) -> Không cần gọi OpenFeign sang User Service")
    void testRedeemVoucher_Free_NoFeignCall() {
        // [ARRANGE]: Voucher miễn phí
        when(voucherRepository.findByCodeIgnoreCase("WELCOME20")).thenReturn(Optional.of(percentVoucher));

        RedeemVoucherRequestDto req = RedeemVoucherRequestDto.builder()
                .userPublicId("usr_an_nguyen_98")
                .build();

        // [ACT]: Thực thi đổi voucher
        Map<String, Object> result = voucherService.redeemVoucher("WELCOME20", req);

        // [ASSERT]: Đổi thành công
        assertTrue((Boolean) result.get("success"));
        assertEquals("voucher.freeVoucher", result.get("messageKey"));

        // verify(..., never()): Đảm bảo phương thức của Feign Client KHÔNG bị gọi vì là voucher 0 điểm
        verify(userServiceClient, never()).updatePoints(anyString(), any());
    }

    @Test
    @DisplayName("8. Đổi voucher bằng điểm tích lũy -> Gọi OpenFeign trừ điểm thành công")
    void testRedeemVoucher_WithPoints_FeignSuccess() {
        // [ARRANGE]: Voucher POINTS50K yêu cầu 5.000 điểm
        when(voucherRepository.findByCodeIgnoreCase("POINTS50K")).thenReturn(Optional.of(pointsVoucher));

        // Giả lập Feign Client: khi gọi updatePoints("usr_an_nguyen_98", ...) thì trả về Map thành công
        when(userServiceClient.updatePoints(eq("usr_an_nguyen_98"), any()))
                .thenReturn(Map.of("success", true, "remainingPoints", 10000));

        RedeemVoucherRequestDto req = RedeemVoucherRequestDto.builder()
                .userPublicId("usr_an_nguyen_98")
                .build();

        // [ACT]: Thực thi đổi voucher
        Map<String, Object> result = voucherService.redeemVoucher("POINTS50K", req);

        // [ASSERT]: Khẳng định kết quả thành công
        assertTrue((Boolean) result.get("success"));
        assertEquals("voucher.redeemSuccess", result.get("messageKey"));

        // verify(..., times(1)): Chứng minh OpenFeign Client THỰC SỰ ĐÃ ĐƯỢC GỌI ĐÚNG 1 LẦN với mã user
        verify(userServiceClient, times(1)).updatePoints(eq("usr_an_nguyen_98"), any());
    }

    @Test
    @DisplayName("9. Đổi voucher bằng điểm nhưng khách không đủ điểm -> OpenFeign báo lỗi -> Ném ngoại lệ VOUCHER_POINTS_NOT_ENOUGH")
    void testRedeemVoucher_WithPoints_FeignInsufficientPoints_ThrowsAppException() {
        // [ARRANGE]: Voucher POINTS50K yêu cầu 5.000 điểm
        when(voucherRepository.findByCodeIgnoreCase("POINTS50K")).thenReturn(Optional.of(pointsVoucher));

        // Giả lập Feign Client: Giả sử User Service ném lỗi 400 vì không đủ 5.000 điểm trong ví
        when(userServiceClient.updatePoints(eq("usr_an_nguyen_98"), any()))
                .thenThrow(new RuntimeException("USER_POINTS_INSUFFICIENT: Số dư điểm không đủ"));

        RedeemVoucherRequestDto req = RedeemVoucherRequestDto.builder()
                .userPublicId("usr_an_nguyen_98")
                .build();

        // [ACT & ASSERT]: Kiểm tra hệ thống có bắt ngoại lệ và trả về đúng ErrorCode hay không
        AppException exception = assertThrows(AppException.class, () ->
                voucherService.redeemVoucher("POINTS50K", req));

        assertEquals(ErrorCode.VOUCHER_POINTS_NOT_ENOUGH, exception.getErrorCode(),
                "Phải ném mã lỗi VOUCHER_POINTS_NOT_ENOUGH khi Feign Client báo lỗi");

        // Chứng minh Feign client đã cố gắng gọi để trừ điểm trước khi phát hiện thiếu điểm
        verify(userServiceClient, times(1)).updatePoints(eq("usr_an_nguyen_98"), any());
    }

    @Test
    @DisplayName("10. Lấy danh sách voucher phân trang trả về PageResponse với status 200")
    void testGetActiveVouchersPaged_Success() {
        org.springframework.data.domain.Page<Voucher> pagedVouchers = new org.springframework.data.domain.PageImpl<>(
                List.of(percentVoucher),
                org.springframework.data.domain.PageRequest.of(0, 6),
                1
        );

        when(voucherRepository.findByIsActiveTrueOrderByPointsCostAsc(any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(pagedVouchers);

        com.chickenfun.voucher.dto.PageResponse<VoucherResponseDto> result = voucherService.getActiveVouchersPaged(
                org.springframework.data.domain.PageRequest.of(0, 6)
        );

        assertNotNull(result);
        assertEquals(200, result.getStatus(), "Status code phải là 200 OK");
        assertEquals("Success", result.getMessage());
        assertEquals(1, result.getContent().size());
        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getTotalPages());
        assertEquals(0, result.getPage());
        assertEquals(1, result.getPageNumber());
    }

    @Test
    @DisplayName("11. getActiveVouchers phân nhánh giữa phân trang và danh sách")
    void testGetActiveVouchers_Branching() {
        org.springframework.data.domain.Page<Voucher> paged = new org.springframework.data.domain.PageImpl<>(
                List.of(percentVoucher),
                org.springframework.data.domain.PageRequest.of(0, 6),
                1
        );
        when(voucherRepository.findByIsActiveTrueOrderByPointsCostAsc(any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(paged);

        Object pagedRes = voucherService.getActiveVouchers(0, 6);
        assertInstanceOf(com.chickenfun.voucher.dto.PageResponse.class, pagedRes);

        when(voucherRepository.findByIsActiveTrueOrderByPointsCostAsc()).thenReturn(List.of(percentVoucher));
        Object unpagedRes = voucherService.getActiveVouchers(null, null);
        assertInstanceOf(List.class, unpagedRes);
    }
}
