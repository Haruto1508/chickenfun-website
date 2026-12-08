package com.chickenfun.order.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.order.dto.FinanceSummaryDto;
import com.chickenfun.order.dto.OrderDto;
import com.chickenfun.order.dto.ReconcilePaymentRequestDto;
import com.chickenfun.order.service.FinanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/finance")
@RequiredArgsConstructor
public class FinanceController {

    private final FinanceService financeService;

    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'ACCOUNTANT')")
    public ResponseEntity<ApiResponse<FinanceSummaryDto>> getFinanceSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(ApiResponse.ok(financeService.getFinanceSummary(from, to)));
    }

    @PatchMapping("/orders/{id}/reconcile")
    @PreAuthorize("hasAnyRole('ADMIN', 'ACCOUNTANT')")
    public ResponseEntity<ApiResponse<OrderDto>> reconcilePaymentStatus(
            @PathVariable String id,
            @Valid @RequestBody ReconcilePaymentRequestDto request) {
        return ResponseEntity.ok(ApiResponse.ok(
                financeService.reconcilePaymentStatus(id, request.getPaymentStatus()),
                "Đối soát trạng thái thanh toán thành công"));
    }
}
