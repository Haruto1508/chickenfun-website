package com.chickenfun.product.service.impl;

import com.chickenfun.product.dto.CategoryResponseDto;
import com.chickenfun.product.dto.MultiLangTextDto;
import com.chickenfun.product.entity.Category;
import com.chickenfun.product.repository.CategoryRepository;
import com.chickenfun.product.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDto> getAllCategories() {
        List<Category> categories = categoryRepository.findAllByOrderBySortOrderAsc();
        return categories.stream().map(c -> CategoryResponseDto.builder()
                .id(c.getId())
                .code(c.getCode())
                .name(new MultiLangTextDto(c.getNameVi(), c.getNameEn(), c.getNameKo()))
                .icon(c.getIcon())
                .sortOrder(c.getSortOrder())
                .isActive(c.getIsActive())
                .build()
        ).collect(Collectors.toList());
    }
}
