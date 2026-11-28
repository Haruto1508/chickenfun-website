package com.chickenfun.product.repository;

import com.chickenfun.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, String> {
    List<Product> findByCategoryId(String categoryId);
    Page<Product> findByCategoryId(String categoryId, Pageable pageable);
    Optional<Product> findByCode(String code);
}
