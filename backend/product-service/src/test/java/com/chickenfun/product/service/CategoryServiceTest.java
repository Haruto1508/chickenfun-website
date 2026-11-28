package com.chickenfun.product.service;

import com.chickenfun.product.dto.CategoryResponseDto;
import com.chickenfun.product.entity.Category;
import com.chickenfun.product.repository.CategoryRepository;
import com.chickenfun.product.service.impl.CategoryServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private CategoryServiceImpl categoryService;

    @Test
    @DisplayName("1. Lấy toàn bộ danh mục sắp xếp theo sortOrder")
    void testGetAllCategories() {
        Category cat1 = Category.builder()
                .id("cat_combo")
                .code("COMBO")
                .nameVi("Combo Tiết Kiệm")
                .icon("Utensils")
                .sortOrder(1)
                .isActive(true)
                .build();

        Category cat2 = Category.builder()
                .id("cat_chicken")
                .code("CHICKEN")
                .nameVi("Gà Rán Giòn Vui Vẻ")
                .icon("Flame")
                .sortOrder(2)
                .isActive(true)
                .build();

        when(categoryRepository.findAllByOrderBySortOrderAsc()).thenReturn(List.of(cat1, cat2));

        List<CategoryResponseDto> categories = categoryService.getAllCategories();

        assertNotNull(categories);
        assertEquals(2, categories.size());
        assertEquals("COMBO", categories.get(0).getCode());
        assertEquals("CHICKEN", categories.get(1).getCode());
    }
}
