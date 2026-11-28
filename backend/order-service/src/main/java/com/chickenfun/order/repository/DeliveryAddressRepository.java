package com.chickenfun.order.repository;

import com.chickenfun.order.entity.DeliveryAddress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryAddressRepository extends JpaRepository<DeliveryAddress, Long> {
    List<DeliveryAddress> findByUserPublicIdOrderByIsDefaultDescCreatedAtDesc(String userPublicId);
    Optional<DeliveryAddress> findByPublicId(String publicId);
}
