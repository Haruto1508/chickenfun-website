package com.chickenfun.product.controller;

import com.chickenfun.product.dto.ApiResponse;
import com.chickenfun.product.dto.PageResponse;
import com.chickenfun.product.dto.ProductResponseDto;
import com.chickenfun.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<Object>> getAllProducts(
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getAllProducts(categoryId, page, size)));
    }

    @GetMapping("/paged")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<PageResponse<ProductResponseDto>>> getProductsPaged(
            @RequestParam(required = false) String categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getProductsPaged(categoryId, page, size)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<ProductResponseDto>> getProductById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getProductById(id)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponseDto>> updateProduct(
            @PathVariable String id,
            @RequestBody ProductResponseDto request) {
        return ResponseEntity.ok(ApiResponse.ok(productService.updateProduct(id, request), "Cập nhật sản phẩm thành công"));
    }

    @PatchMapping("/{id}/stock")
    @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponseDto>> toggleStock(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.toggleStock(id), "Cập nhật kho thành công"));
    }
}
