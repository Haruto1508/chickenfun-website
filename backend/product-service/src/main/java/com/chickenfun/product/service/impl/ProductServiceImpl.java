package com.chickenfun.product.service.impl;

import com.chickenfun.product.dto.MultiLangTextDto;
import com.chickenfun.product.dto.PageResponse;
import com.chickenfun.product.dto.ProductResponseDto;
import com.chickenfun.product.entity.Product;
import com.chickenfun.product.exception.AppException;
import com.chickenfun.product.exception.ErrorCode;
import com.chickenfun.product.repository.ProductRepository;
import com.chickenfun.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponseDto> getAllProducts(String categoryId) {
        List<Product> products = (categoryId != null && !categoryId.isBlank())
                ? productRepository.findByCategoryId(categoryId)
                : productRepository.findAll();

        return products.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Object getAllProducts(String categoryId, Integer page, Integer size) {
        if (page != null && size != null) {
            return getProductsPaged(categoryId, page, size);
        }
        return getAllProducts(categoryId);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponseDto> getProductsPaged(String categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
        return getAllProductsPaged(categoryId, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponseDto> getAllProductsPaged(String categoryId, Pageable pageable) {
        Page<Product> page = (categoryId != null && !categoryId.isBlank())
                ? productRepository.findByCategoryId(categoryId, pageable)
                : productRepository.findAll(pageable);

        return PageResponse.of(page.map(this::mapToDto));
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponseDto getProductById(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND, "Không tìm thấy món ăn với mã: " + id));
        return mapToDto(product);
    }

    @Override
    public ProductResponseDto updateProduct(String id, ProductResponseDto request) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND, "Không tìm thấy món ăn với mã: " + id));

        if (request.getName() != null) {
            existing.setNameVi(request.getName().getVi());
            existing.setNameEn(request.getName().getEn());
            existing.setNameKo(request.getName().getKo());
        }
        if (request.getDescription() != null) {
            existing.setDescriptionVi(request.getDescription().getVi());
            existing.setDescriptionEn(request.getDescription().getEn());
            existing.setDescriptionKo(request.getDescription().getKo());
        }
        if (request.getPrice() != null) existing.setPrice(request.getPrice());
        if (request.getImageUrl() != null) existing.setImageUrl(request.getImageUrl());
        if (request.getIsSpicy() != null) existing.setIsSpicy(request.getIsSpicy());
        if (request.getIsCombo() != null) existing.setIsCombo(request.getIsCombo());
        if (request.getInStock() != null) existing.setInStock(request.getInStock());
        existing.setUpdatedAt(OffsetDateTime.now());

        Product saved = productRepository.save(existing);
        return mapToDto(saved);
    }

    @Override
    public ProductResponseDto toggleStock(String id) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND, "Không tìm thấy món ăn với mã: " + id));

        existing.setInStock(!Boolean.TRUE.equals(existing.getInStock()));
        existing.setUpdatedAt(OffsetDateTime.now());
        Product saved = productRepository.save(existing);
        return mapToDto(saved);
    }

    private ProductResponseDto mapToDto(Product p) {
        return ProductResponseDto.builder()
                .id(p.getId())
                .publicId(p.getPublicId() != null ? p.getPublicId() : p.getId())
                .categoryId(p.getCategoryId())
                .code(p.getCode())
                .name(new MultiLangTextDto(p.getNameVi(), p.getNameEn(), p.getNameKo()))
                .description(new MultiLangTextDto(p.getDescriptionVi(), p.getDescriptionEn(), p.getDescriptionKo()))
                .price(p.getPrice())
                .imageUrl(p.getImageUrl())
                .isSpicy(p.getIsSpicy())
                .isCombo(p.getIsCombo())
                .inStock(p.getInStock())
                .calories(p.getCalories())
                .build();
    }
}
