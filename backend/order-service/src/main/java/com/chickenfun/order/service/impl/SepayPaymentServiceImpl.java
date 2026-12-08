package com.chickenfun.order.service.impl;

import com.chickenfun.order.dto.SepayConfigDto;
import com.chickenfun.order.dto.SepayWebhookRequestDto;
import com.chickenfun.order.dto.SepayWebhookResponseDto;
import com.chickenfun.order.entity.Order;
import com.chickenfun.order.repository.OrderRepository;
import com.chickenfun.order.service.SepayPaymentService;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
@Setter
@Transactional
public class SepayPaymentServiceImpl implements SepayPaymentService {

    private static final String SEPAY_QR_BASE_URL = "https://qr.sepay.vn/img";
    private static final String APIKEY_PREFIX = "Apikey ";
    private static final Pattern PAYMENT_CODE_PATTERN =
            Pattern.compile("(CF\\d{6,}|(?:JB|POS)-?\\d{8}-?\\d{3,})", Pattern.CASE_INSENSITIVE);

    private final OrderRepository orderRepository;

    @Value("${sepay.api-key:}")
    private String apiKey = "";

    @Value("${sepay.bank-code:}")
    private String bankCode = "";

    @Value("${sepay.account-number:}")
    private String accountNumber = "";

    @Value("${sepay.account-name:}")
    private String accountName = "";

    @Override
    @Transactional(readOnly = true)
    public boolean verifyApiKey(String authorizationHeader) {
        if (apiKey == null || apiKey.isBlank() || authorizationHeader == null || authorizationHeader.isBlank()) {
            return false;
        }
        String trimmed = authorizationHeader.trim();
        if (trimmed.length() <= APIKEY_PREFIX.length()
                || !trimmed.substring(0, APIKEY_PREFIX.length()).equalsIgnoreCase(APIKEY_PREFIX)) {
            return false;
        }
        String providedKey = trimmed.substring(APIKEY_PREFIX.length()).trim();
        return MessageDigest.isEqual(
                apiKey.trim().getBytes(StandardCharsets.UTF_8),
                providedKey.getBytes(StandardCharsets.UTF_8)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public SepayConfigDto getPublicConfig() {
        boolean configured = bankCode != null && !bankCode.isBlank()
                && accountNumber != null && !accountNumber.isBlank();
        return SepayConfigDto.builder()
                .bankCode(bankCode)
                .accountNumber(accountNumber)
                .accountName(accountName)
                .enabled(configured)
                .qrBaseUrl(SEPAY_QR_BASE_URL)
                .build();
    }

    @Override
    public SepayWebhookResponseDto processWebhook(SepayWebhookRequestDto payload) {
        if (payload == null) {
            return SepayWebhookResponseDto.builder()
                    .success(false)
                    .message("Payload webhook rỗng")
                    .build();
        }

        if (payload.getId() != null && orderRepository.existsBySepayTransactionId(payload.getId())) {
            log.info("SePay webhook id={} đã được xử lý trước đó (idempotent skip)", payload.getId());
            return SepayWebhookResponseDto.builder()
                    .success(true)
                    .message("Giao dịch đã được xử lý trước đó")
                    .build();
        }

        if (!"in".equalsIgnoreCase(payload.getTransferType())) {
            log.debug("Bỏ qua giao dịch SePay id={} có transferType={}", payload.getId(), payload.getTransferType());
            return SepayWebhookResponseDto.builder()
                    .success(true)
                    .message("Bỏ qua giao dịch không phải tiền vào")
                    .build();
        }

        List<String> candidateCodes = extractCandidateCodes(payload);
        if (candidateCodes.isEmpty()) {
            log.info("Không tìm thấy mã thanh toán trong SePay webhook id={}, content='{}'",
                    payload.getId(), payload.getContent());
            return SepayWebhookResponseDto.builder()
                    .success(true)
                    .message("Không tìm thấy mã thanh toán ChickenFun trong nội dung chuyển khoản")
                    .build();
        }

        Optional<Order> matchedOrderOpt = findOrderByCandidates(candidateCodes);
        if (matchedOrderOpt.isEmpty()) {
            log.warn("Không tìm thấy đơn hàng khớp với mã thanh toán {} (SePay id={})",
                    candidateCodes, payload.getId());
            return SepayWebhookResponseDto.builder()
                    .success(true)
                    .message("Không tìm thấy đơn hàng tương ứng")
                    .build();
        }

        Order order = matchedOrderOpt.get();

        if ("PAID".equalsIgnoreCase(order.getPaymentStatus())) {
            log.info("Đơn hàng {} ({}) đã ở trạng thái PAID trước đó", order.getOrderNumber(), order.getPaymentCode());
            return SepayWebhookResponseDto.builder()
                    .success(true)
                    .message("Đơn hàng đã được thanh toán trước đó")
                    .orderNumber(order.getOrderNumber())
                    .paymentCode(order.getPaymentCode())
                    .paymentStatus(order.getPaymentStatus())
                    .build();
        }

        BigDecimal transferAmount = payload.getTransferAmount();
        if (transferAmount == null || order.getTotalAmount() == null
                || transferAmount.compareTo(order.getTotalAmount()) < 0) {
            log.warn("Cảnh báo thanh toán thiếu tiền cho đơn {}: nhận={}, yêu cầu={} (SePay id={})",
                    order.getOrderNumber(), transferAmount, order.getTotalAmount(), payload.getId());
            return SepayWebhookResponseDto.builder()
                    .success(true)
                    .message("Số tiền chuyển khoản nhỏ hơn tổng giá trị đơn hàng")
                    .orderNumber(order.getOrderNumber())
                    .paymentCode(order.getPaymentCode())
                    .paymentStatus(order.getPaymentStatus())
                    .build();
        }

        order.setPaymentMethod("QR_TRANSFER");
        order.setPaymentStatus("PAID");
        order.setSepayTransactionId(payload.getId());
        order.setPaidAt(OffsetDateTime.now());
        order.setUpdatedAt(OffsetDateTime.now());
        orderRepository.save(order);

        log.info("Xác nhận thanh toán SePay thành công: đơn={}, paymentCode={}, số tiền={}, sepayId={}",
                order.getOrderNumber(), order.getPaymentCode(), transferAmount, payload.getId());

        return SepayWebhookResponseDto.builder()
                .success(true)
                .message("Xác nhận thanh toán thành công")
                .orderNumber(order.getOrderNumber())
                .paymentCode(order.getPaymentCode())
                .paymentStatus("PAID")
                .build();
    }

    private List<String> extractCandidateCodes(SepayWebhookRequestDto payload) {
        Set<String> candidates = new LinkedHashSet<>();
        addCandidateWithNormalization(candidates, payload.getCode());

        if (payload.getContent() != null && !payload.getContent().isBlank()) {
            Matcher matcher = PAYMENT_CODE_PATTERN.matcher(payload.getContent());
            while (matcher.find()) {
                addCandidateWithNormalization(candidates, matcher.group(1));
            }
        }
        return new ArrayList<>(candidates);
    }

    private void addCandidateWithNormalization(Set<String> candidates, String rawCode) {
        if (rawCode == null || rawCode.isBlank()) {
            return;
        }
        String normalized = rawCode.trim().toUpperCase(Locale.ROOT);
        candidates.add(normalized);

        // Nếu ngân hàng bỏ dấu '-' ở JB-20261208-123 -> JB20261208123, khôi phục lại định dạng chuẩn
        if (normalized.matches("^JB\\d{11,}$")) {
            candidates.add("JB-" + normalized.substring(2, 10) + "-" + normalized.substring(10));
        } else if (normalized.matches("^POS\\d{11,}$")) {
            candidates.add("POS-" + normalized.substring(3, 11) + "-" + normalized.substring(11));
        }
    }

    private Optional<Order> findOrderByCandidates(List<String> candidates) {
        for (String code : candidates) {
            Optional<Order> byPaymentCode = orderRepository.findByPaymentCodeIgnoreCase(code);
            if (byPaymentCode.isPresent()) {
                return byPaymentCode;
            }
            Optional<Order> byOrderNumber = orderRepository.findByOrderNumberIgnoreCase(code);
            if (byOrderNumber.isPresent()) {
                return byOrderNumber;
            }
        }
        return Optional.empty();
    }
}
