package com.chickenfun.order.service;

import com.chickenfun.order.entity.DeliveryAddress;

import java.util.List;

public interface DeliveryAddressService {
    List<DeliveryAddress> getAddressesByUser(String userPublicId);
    DeliveryAddress createAddress(DeliveryAddress address);
    void setDefaultAddress(Long id, String userPublicId);
    void deleteAddress(Long id);
}
