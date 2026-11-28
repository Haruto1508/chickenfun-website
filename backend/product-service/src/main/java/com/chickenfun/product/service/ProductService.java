package com.chickenfun.product.service;

import com.chickenfun.product.dto.ProductResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ProductService {
    List<ProductResponseDto> getAllProducts(String categoryId);
    Page<ProductResponseDto> getAllProductsPaged(String categoryId, Pageable pageable);
    ProductResponseDto getProductById(String id);
    ProductResponseDto updateProduct(String id, ProductResponseDto request);
    ProductResponseDto toggleStock(String id);
}
