package com.chickenfun.order.controller;

import com.chickenfun.order.entity.DeliveryAddress;
import com.chickenfun.order.service.DeliveryAddressService;
import lombok.RequiredArgsConstructor;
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
    public ResponseEntity<List<DeliveryAddress>> getAddressesByUser(@RequestParam String userPublicId) {
        return ResponseEntity.ok(addressService.getAddressesByUser(userPublicId));
    }

    @PostMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<DeliveryAddress> createAddress(@RequestBody DeliveryAddress address) {
        return ResponseEntity.ok(addressService.createAddress(address));
    }

    @PutMapping("/{id}/default")
    @PreAuthorize("permitAll()")
    public ResponseEntity<Void> setDefaultAddress(@PathVariable Long id, @RequestParam String userPublicId) {
        addressService.setDefaultAddress(id, userPublicId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long id) {
        addressService.deleteAddress(id);
        return ResponseEntity.noContent().build();
    }
}
