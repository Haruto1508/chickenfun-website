package com.chickenfun.order.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "voucher-service")
public interface VoucherServiceClient {

    @GetMapping("/api/v1/vouchers/{code}")
    Map<String, Object> getVoucher(@PathVariable("code") String code);

    @PostMapping("/api/v1/vouchers/validate")
    Map<String, Object> validateVoucher(@RequestBody Map<String, Object> body);
}
