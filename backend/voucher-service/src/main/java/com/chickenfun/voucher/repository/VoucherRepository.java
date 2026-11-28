package com.chickenfun.voucher.repository;

import com.chickenfun.voucher.entity.Voucher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    Optional<Voucher> findByCodeIgnoreCaseAndIsActiveTrue(String code);
    Optional<Voucher> findByCodeIgnoreCase(String code);
    Optional<Voucher> findByPublicId(String publicId);
    List<Voucher> findByIsActiveTrueOrderByPointsCostAsc();
    Page<Voucher> findByIsActiveTrueOrderByPointsCostAsc(Pageable pageable);
    List<Voucher> findAllByOrderByCreatedAtDesc();
    Page<Voucher> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
