package com.chickenfun.order.repository;

import com.chickenfun.order.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, String> {
    List<Order> findAllByOrderByCreatedAtDesc();
    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Optional<Order> findByOrderNumber(String orderNumber);
    Optional<Order> findByOrderNumberIgnoreCase(String orderNumber);
    Optional<Order> findByPublicId(String publicId);
    Optional<Order> findByPaymentCodeIgnoreCase(String paymentCode);
    boolean existsBySepayTransactionId(Long sepayTransactionId);
}
