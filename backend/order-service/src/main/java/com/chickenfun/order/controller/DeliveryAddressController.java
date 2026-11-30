package com.chickenfun.order.controller;

import com.chickenfun.common.dto.ApiResponse;
import com.chickenfun.order.entity.DeliveryAddress;
import com.chickenfun.order.service.DeliveryAddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/addresses")
@RequiredArgsConstructor
public class DeliveryAddressController {

    private final DeliveryAddressService addressService;

    @GetMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<List<DeliveryAddress>>> getAddressesByUser(@RequestParam String userPublicId) {
        return ResponseEntity.ok(ApiResponse.ok(addressService.getAddressesByUser(userPublicId)));
    }

    @PostMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<DeliveryAddress>> createAddress(@RequestBody DeliveryAddress address) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(addressService.createAddress(address), "Tạo địa chỉ thành công"));
    }

    @PutMapping("/{id}/default")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<Void>> setDefaultAddress(@PathVariable Long id, @RequestParam String userPublicId) {
        addressService.setDefaultAddress(id, userPublicId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đặt địa chỉ mặc định thành công"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable Long id) {
        addressService.deleteAddress(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa địa chỉ thành công"));
    }
}
