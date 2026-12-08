package com.chickenfun.order.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.order.dto.SepayConfigDto;
import com.chickenfun.order.dto.SepayWebhookRequestDto;
import com.chickenfun.order.dto.SepayWebhookResponseDto;
import com.chickenfun.order.service.SepayPaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final SepayPaymentService sepayPaymentService;

    @GetMapping("/sepay/config")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<SepayConfigDto>> getSepayConfig() {
        return ResponseEntity.ok(ApiResponse.ok(sepayPaymentService.getPublicConfig()));
    }

    @PostMapping("/sepay/webhook")
    @PreAuthorize("permitAll()")
    public ResponseEntity<SepayWebhookResponseDto> handleSepayWebhook(
            @RequestHeader(value = "Authorization", required = false) String authorizationHeader,
            @RequestBody SepayWebhookRequestDto payload) {
        if (!sepayPaymentService.verifyApiKey(authorizationHeader)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(SepayWebhookResponseDto.builder()
                            .success(false)
                            .message("Unauthorized: Invalid SePay API Key")
                            .build());
        }

        SepayWebhookResponseDto result = sepayPaymentService.processWebhook(payload);
        return ResponseEntity.ok(result);
    }
}
