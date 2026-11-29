package com.chickenfun.voucher.controller;

import com.chickenfun.voucher.dto.ApiResponse;
import com.chickenfun.voucher.dto.VoucherResponseDto;
import com.chickenfun.voucher.service.VoucherService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * =============================================================================
 * 🍗 CHICKENFUN - UNIT TEST CHO VOUCHER CONTROLLER
 * =============================================================================
 */
@ExtendWith(MockitoExtension.class)
class VoucherControllerTest {

    @Mock
    private VoucherService voucherService;

    @InjectMocks
    private VoucherController voucherController;

    private VoucherResponseDto mockVoucher;

    @BeforeEach
    void setUp() {
        mockVoucher = VoucherResponseDto.builder()
                .id(1L)
                .code("WELCOME20")
                .discountType("PERCENT")
                .discountValue(BigDecimal.valueOf(20))
                .minOrderAmount(BigDecimal.valueOf(120000))
                .maxDiscount(BigDecimal.valueOf(40000))
                .isActive(true)
                .build();
    }

    @Test
    @DisplayName("1. GET /api/v1/vouchers trả về ApiResponse<Object> và 200 OK")
    void testGetActiveVouchers() {
        when(voucherService.getActiveVouchers(0, 6)).thenReturn(List.of(mockVoucher));

        ResponseEntity<ApiResponse<Object>> response = voucherController.getActiveVouchers(0, 6);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(200, response.getBody().getStatus());
        verify(voucherService, times(1)).getActiveVouchers(0, 6);
    }

    @Test
    @DisplayName("2. GET /api/v1/vouchers/{code} trả về ApiResponse<VoucherResponseDto>")
    void testGetVoucherByCode() {
        when(voucherService.getVoucherByCode("WELCOME20")).thenReturn(mockVoucher);

        ResponseEntity<ApiResponse<VoucherResponseDto>> response = voucherController.getVoucherByCode("WELCOME20");

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("WELCOME20", response.getBody().getData().getCode());
        verify(voucherService, times(1)).getVoucherByCode("WELCOME20");
    }

    @Test
    @DisplayName("3. POST /api/v1/vouchers tạo voucher mới trả về 201 CREATED")
    void testCreateVoucher() {
        when(voucherService.createVoucher(mockVoucher)).thenReturn(mockVoucher);

        ResponseEntity<ApiResponse<VoucherResponseDto>> response = voucherController.createVoucher(mockVoucher);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(201, response.getBody().getStatus());
        assertEquals("Tạo voucher thành công", response.getBody().getMessage());
        verify(voucherService, times(1)).createVoucher(mockVoucher);
    }

    @Test
    @DisplayName("4. PATCH /api/v1/vouchers/{id}/toggle bật tắt kích hoạt voucher")
    void testToggleActive() {
        mockVoucher.setIsActive(false);
        when(voucherService.toggleActive(1L)).thenReturn(mockVoucher);

        ResponseEntity<ApiResponse<VoucherResponseDto>> response = voucherController.toggleActive(1L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(200, response.getBody().getStatus());
        assertEquals("Cập nhật trạng thái voucher thành công", response.getBody().getMessage());
        assertFalse(response.getBody().getData().getIsActive());
        verify(voucherService, times(1)).toggleActive(1L);
    }
}
