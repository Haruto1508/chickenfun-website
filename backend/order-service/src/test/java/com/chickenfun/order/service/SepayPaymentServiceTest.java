package com.chickenfun.order.service;

import com.chickenfun.order.dto.SepayConfigDto;
import com.chickenfun.order.dto.SepayWebhookRequestDto;
import com.chickenfun.order.dto.SepayWebhookResponseDto;
import com.chickenfun.order.entity.Order;
import com.chickenfun.order.repository.OrderRepository;
import com.chickenfun.order.service.impl.SepayPaymentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SepayPaymentServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private SepayPaymentServiceImpl sepayPaymentService;

    private Order pendingOrder;

    @BeforeEach
    void setUp() {
        sepayPaymentService.setApiKey("TEST_SEPAY_SECRET_KEY");
        sepayPaymentService.setBankCode("MBBank");
        sepayPaymentService.setAccountNumber("VQRQALYXL6596");
        sepayPaymentService.setAccountName("NGUYEN HOANG THAI VINH");

        pendingOrder = Order.builder()
                .id("ord_test_01")
                .publicId("ord_pub_20261208_123456")
                .orderNumber("JB-20261208-123")
                .paymentCode("CF261208123456")
                .paymentMethod("QR_TRANSFER")
                .paymentStatus("PENDING")
                .status("PENDING")
                .totalAmount(BigDecimal.valueOf(150000))
                .build();
    }

    @Test
    @DisplayName("1. Xác thực API Key đúng chuẩn Apikey <key> thành công")
    void testVerifyApiKey_Valid() {
        assertTrue(sepayPaymentService.verifyApiKey("Apikey TEST_SEPAY_SECRET_KEY"));
        assertTrue(sepayPaymentService.verifyApiKey("apikey TEST_SEPAY_SECRET_KEY"));
    }

    @Test
    @DisplayName("2. Từ chối API Key sai, thiếu prefix hoặc cấu hình rỗng")
    void testVerifyApiKey_Invalid() {
        assertFalse(sepayPaymentService.verifyApiKey(null));
        assertFalse(sepayPaymentService.verifyApiKey(""));
        assertFalse(sepayPaymentService.verifyApiKey("Bearer TEST_SEPAY_SECRET_KEY"));
        assertFalse(sepayPaymentService.verifyApiKey("Apikey WRONG_KEY"));

        sepayPaymentService.setApiKey("");
        assertFalse(sepayPaymentService.verifyApiKey("Apikey "));
    }

    @Test
    @DisplayName("3. Lấy cấu hình SePay công khai không làm lộ API Key")
    void testGetPublicConfig() {
        SepayConfigDto config = sepayPaymentService.getPublicConfig();

        assertTrue(config.isEnabled());
        assertEquals("MBBank", config.getBankCode());
        assertEquals("VQRQALYXL6596", config.getAccountNumber());
        assertEquals("NGUYEN HOANG THAI VINH", config.getAccountName());
        assertEquals("https://qr.sepay.vn/img", config.getQrBaseUrl());
    }

    @Test
    @DisplayName("4. Webhook tiền vào khớp paymentCode và đủ tiền -> Cập nhật PAID")
    void testProcessWebhook_MatchByCode_Success() {
        SepayWebhookRequestDto payload = SepayWebhookRequestDto.builder()
                .id(92704L)
                .gateway("MBBank")
                .transferType("in")
                .code("CF261208123456")
                .content("CF261208123456 thanh toan ChickenFun")
                .transferAmount(BigDecimal.valueOf(150000))
                .build();

        when(orderRepository.existsBySepayTransactionId(92704L)).thenReturn(false);
        when(orderRepository.findByPaymentCodeIgnoreCase("CF261208123456")).thenReturn(Optional.of(pendingOrder));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        SepayWebhookResponseDto response = sepayPaymentService.processWebhook(payload);

        assertTrue(response.isSuccess());
        assertEquals("PAID", response.getPaymentStatus());
        assertEquals("PAID", pendingOrder.getPaymentStatus());
        assertEquals(92704L, pendingOrder.getSepayTransactionId());
        assertNotNull(pendingOrder.getPaidAt());
        verify(orderRepository, times(1)).save(pendingOrder);
    }

    @Test
    @DisplayName("5. Webhook không có field code nhưng content chứa mã đơn -> Tự bóc tách regex và cập nhật PAID")
    void testProcessWebhook_ExtractFromContent_Success() {
        SepayWebhookRequestDto payload = SepayWebhookRequestDto.builder()
                .id(92705L)
                .gateway("MBBank")
                .transferType("in")
                .code(null)
                .content("MBVCB.12345.CF261208123456.CT tu NGUYEN VAN A")
                .transferAmount(BigDecimal.valueOf(160000))
                .build();

        when(orderRepository.existsBySepayTransactionId(92705L)).thenReturn(false);
        when(orderRepository.findByPaymentCodeIgnoreCase("CF261208123456")).thenReturn(Optional.of(pendingOrder));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        SepayWebhookResponseDto response = sepayPaymentService.processWebhook(payload);

        assertTrue(response.isSuccess());
        assertEquals("PAID", pendingOrder.getPaymentStatus());
        assertEquals(92705L, pendingOrder.getSepayTransactionId());
    }

    @Test
    @DisplayName("6. Chống xử lý trùng giao dịch (idempotency theo sepayTransactionId)")
    void testProcessWebhook_DuplicateTransactionId_Skipped() {
        SepayWebhookRequestDto payload = SepayWebhookRequestDto.builder()
                .id(92704L)
                .transferType("in")
                .code("CF261208123456")
                .transferAmount(BigDecimal.valueOf(150000))
                .build();

        when(orderRepository.existsBySepayTransactionId(92704L)).thenReturn(true);

        SepayWebhookResponseDto response = sepayPaymentService.processWebhook(payload);

        assertTrue(response.isSuccess());
        verify(orderRepository, never()).save(any());
    }

    @Test
    @DisplayName("7. Bỏ qua giao dịch tiền ra (transferType = out)")
    void testProcessWebhook_OutgoingTransfer_Ignored() {
        SepayWebhookRequestDto payload = SepayWebhookRequestDto.builder()
                .id(92706L)
                .transferType("out")
                .code("CF261208123456")
                .transferAmount(BigDecimal.valueOf(150000))
                .build();

        when(orderRepository.existsBySepayTransactionId(92706L)).thenReturn(false);

        SepayWebhookResponseDto response = sepayPaymentService.processWebhook(payload);

        assertTrue(response.isSuccess());
        assertEquals("PENDING", pendingOrder.getPaymentStatus());
        verify(orderRepository, never()).save(any());
    }

    @Test
    @DisplayName("8. Chuyển thiếu tiền -> Không đánh dấu PAID")
    void testProcessWebhook_Underpayment_RemainsPending() {
        SepayWebhookRequestDto payload = SepayWebhookRequestDto.builder()
                .id(92707L)
                .transferType("in")
                .code("CF261208123456")
                .transferAmount(BigDecimal.valueOf(100000))
                .build();

        when(orderRepository.existsBySepayTransactionId(92707L)).thenReturn(false);
        when(orderRepository.findByPaymentCodeIgnoreCase("CF261208123456")).thenReturn(Optional.of(pendingOrder));

        SepayWebhookResponseDto response = sepayPaymentService.processWebhook(payload);

        assertTrue(response.isSuccess());
        assertEquals("PENDING", pendingOrder.getPaymentStatus());
        assertNull(pendingOrder.getSepayTransactionId());
        verify(orderRepository, never()).save(any());
    }
}
