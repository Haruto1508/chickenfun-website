package com.chickenfun.order.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.order.dto.SepayConfigDto;
import com.chickenfun.order.dto.SepayWebhookRequestDto;
import com.chickenfun.order.dto.SepayWebhookResponseDto;
import com.chickenfun.order.service.SepayPaymentService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentControllerTest {

    @Mock
    private SepayPaymentService sepayPaymentService;

    @InjectMocks
    private PaymentController paymentController;

    @Test
    @DisplayName("1. GET /api/v1/payments/sepay/config trả về cấu hình công khai 200 OK")
    void testGetSepayConfig() {
        SepayConfigDto dto = SepayConfigDto.builder()
                .bankCode("MBBank")
                .accountNumber("VQRQALYXL6596")
                .accountName("NGUYEN HOANG THAI VINH")
                .enabled(true)
                .qrBaseUrl("https://qr.sepay.vn/img")
                .build();

        when(sepayPaymentService.getPublicConfig()).thenReturn(dto);

        ResponseEntity<ApiResponse<SepayConfigDto>> response = paymentController.getSepayConfig();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("VQRQALYXL6596", response.getBody().getData().getAccountNumber());
    }

    @Test
    @DisplayName("2. POST /api/v1/payments/sepay/webhook sai API Key -> Trả về 401 Unauthorized")
    void testHandleSepayWebhook_Unauthorized() {
        SepayWebhookRequestDto payload = SepayWebhookRequestDto.builder()
                .id(1L)
                .transferAmount(BigDecimal.valueOf(50000))
                .build();

        when(sepayPaymentService.verifyApiKey("Apikey INVALID")).thenReturn(false);

        ResponseEntity<SepayWebhookResponseDto> response =
                paymentController.handleSepayWebhook("Apikey INVALID", payload);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertFalse(response.getBody().isSuccess());
        verify(sepayPaymentService, never()).processWebhook(any());
    }

    @Test
    @DisplayName("3. POST /api/v1/payments/sepay/webhook hợp lệ -> Trả về 200 OK với success=true")
    void testHandleSepayWebhook_Success() {
        SepayWebhookRequestDto payload = SepayWebhookRequestDto.builder()
                .id(100L)
                .transferType("in")
                .code("CF261208123456")
                .transferAmount(BigDecimal.valueOf(100000))
                .build();

        SepayWebhookResponseDto serviceRes = SepayWebhookResponseDto.builder()
                .success(true)
                .message("Xác nhận thanh toán thành công")
                .orderNumber("JB-20261208-123")
                .paymentStatus("PAID")
                .build();

        when(sepayPaymentService.verifyApiKey("Apikey VALID_KEY")).thenReturn(true);
        when(sepayPaymentService.processWebhook(payload)).thenReturn(serviceRes);

        ResponseEntity<SepayWebhookResponseDto> response =
                paymentController.handleSepayWebhook("Apikey VALID_KEY", payload);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("PAID", response.getBody().getPaymentStatus());
    }
}
