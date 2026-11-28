package com.chickenfun.order.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "user-service")
public interface UserServiceClient {

    @GetMapping("/api/v1/users/{publicId}")
    Map<String, Object> getUserProfile(@PathVariable("publicId") String publicId);

    @PostMapping("/api/v1/users/{publicId}/points")
    Map<String, Object> updatePoints(
            @PathVariable("publicId") String publicId,
            @RequestBody Map<String, Object> body
    );
}
