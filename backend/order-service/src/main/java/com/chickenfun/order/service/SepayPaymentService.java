package com.chickenfun.order.service;

import com.chickenfun.order.dto.SepayConfigDto;
import com.chickenfun.order.dto.SepayWebhookRequestDto;
import com.chickenfun.order.dto.SepayWebhookResponseDto;

public interface SepayPaymentService {
    boolean verifyApiKey(String authorizationHeader);

    SepayConfigDto getPublicConfig();

    SepayWebhookResponseDto processWebhook(SepayWebhookRequestDto payload);
}
