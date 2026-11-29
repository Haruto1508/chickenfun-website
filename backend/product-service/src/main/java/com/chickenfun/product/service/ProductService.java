package com.chickenfun.product.service;

import com.chickenfun.product.dto.PageResponse;
import com.chickenfun.product.dto.ProductResponseDto;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ProductService {
    List<ProductResponseDto> getAllProducts(String categoryId);
    Object getAllProducts(String categoryId, Integer page, Integer size);
    PageResponse<ProductResponseDto> getProductsPaged(String categoryId, int page, int size);
    PageResponse<ProductResponseDto> getAllProductsPaged(String categoryId, Pageable pageable);
    ProductResponseDto getProductById(String id);
    ProductResponseDto updateProduct(String id, ProductResponseDto request);
    ProductResponseDto toggleStock(String id);
}
