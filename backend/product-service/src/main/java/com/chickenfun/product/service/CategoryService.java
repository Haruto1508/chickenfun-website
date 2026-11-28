package com.chickenfun.product.service;

import com.chickenfun.product.dto.CategoryResponseDto;

import java.util.List;

public interface CategoryService {
    List<CategoryResponseDto> getAllCategories();
}
