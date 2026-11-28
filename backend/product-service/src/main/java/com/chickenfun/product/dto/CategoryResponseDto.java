package com.chickenfun.product.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryResponseDto {
    private String id;
    private String publicId;
    private String code;
    private MultiLangTextDto name;
    private String icon;
    private Integer sortOrder;
    private Boolean isActive;
}
