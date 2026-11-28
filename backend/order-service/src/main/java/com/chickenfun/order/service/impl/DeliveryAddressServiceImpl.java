package com.chickenfun.order.service.impl;

import com.chickenfun.order.entity.DeliveryAddress;
import com.chickenfun.order.repository.DeliveryAddressRepository;
import com.chickenfun.order.service.DeliveryAddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class DeliveryAddressServiceImpl implements DeliveryAddressService {

    private final DeliveryAddressRepository addressRepository;

    @Override
    @Transactional(readOnly = true)
    public List<DeliveryAddress> getAddressesByUser(String userPublicId) {
        return addressRepository.findByUserPublicIdOrderByIsDefaultDescCreatedAtDesc(userPublicId);
    }

    @Override
    public DeliveryAddress createAddress(DeliveryAddress address) {
        if (address.getPublicId() == null || address.getPublicId().isBlank()) {
            String label = address.getLabel() != null ? address.getLabel().toLowerCase() : "addr";
            address.setPublicId("addr_" + label + "_" + UUID.randomUUID().toString().substring(0, 6));
        }

        if (Boolean.TRUE.equals(address.getIsDefault()) && address.getUserPublicId() != null) {
            List<DeliveryAddress> existing = addressRepository.findByUserPublicIdOrderByIsDefaultDescCreatedAtDesc(address.getUserPublicId());
            existing.forEach(a -> {
                a.setIsDefault(false);
                addressRepository.save(a);
            });
        }

        address.setCreatedAt(OffsetDateTime.now());
        address.setUpdatedAt(OffsetDateTime.now());
        return addressRepository.save(address);
    }

    @Override
    public void setDefaultAddress(Long id, String userPublicId) {
        List<DeliveryAddress> userAddresses = addressRepository.findByUserPublicIdOrderByIsDefaultDescCreatedAtDesc(userPublicId);
        userAddresses.forEach(a -> {
            a.setIsDefault(a.getId().equals(id));
            addressRepository.save(a);
        });
    }

    @Override
    public void deleteAddress(Long id) {
        addressRepository.deleteById(id);
    }
}
