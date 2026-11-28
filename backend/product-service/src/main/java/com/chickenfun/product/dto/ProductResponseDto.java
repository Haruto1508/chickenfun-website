package com.chickenfun.product.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponseDto {
    private String id;
    private String publicId;
    private String categoryId;
    private String code;
    private MultiLangTextDto name;
    private MultiLangTextDto description;
    private BigDecimal price;
    private String imageUrl;
    private Boolean isSpicy;
    private Boolean isCombo;
    private Boolean inStock;
    private Integer calories;
}
