package com.chickenfun.product.controller;

import com.chickenfun.product.dto.ApiResponse;
import com.chickenfun.product.dto.MultiLangTextDto;
import com.chickenfun.product.dto.ProductResponseDto;
import com.chickenfun.product.service.ProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * =============================================================================
 * 🍗 CHICKENFUN - UNIT TEST CHO PRODUCT CONTROLLER
 * =============================================================================
 * Đảm bảo:
 * 1. Controller không giữ logic phân nhánh, chỉ gọi ProductService.
 * 2. Phản hồi luôn bọc trong ApiResponse<T> chuẩn hóa.
 * 3. Trả về đúng HTTP Status 200 OK.
 * =============================================================================
 */
@ExtendWith(MockitoExtension.class)
class ProductControllerTest {

    @Mock
    private ProductService productService;

    @InjectMocks
    private ProductController productController;

    private ProductResponseDto mockProduct;

    @BeforeEach
    void setUp() {
        mockProduct = ProductResponseDto.builder()
                .id("prod_chk_1pc")
                .publicId("prd_chk_1pc_pub")
                .categoryId("cat_chicken")
                .code("CK01")
                .name(new MultiLangTextDto("1 Miếng Gà Rán Giòn Cay", "1 Pc Crispy Chicken", "치킨 1조각"))
                .price(BigDecimal.valueOf(36000))
                .inStock(true)
                .build();
    }

    @Test
    @DisplayName("1. GET /api/v1/products bọc kết quả trong ApiResponse<Object> và trả về 200 OK")
    void testGetAllProducts() {
        when(productService.getAllProducts("cat_chicken", 0, 8)).thenReturn(List.of(mockProduct));

        ResponseEntity<ApiResponse<Object>> response = productController.getAllProducts("cat_chicken", 0, 8);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(200, response.getBody().getStatus());
        assertEquals("Success", response.getBody().getMessage());
        verify(productService, times(1)).getAllProducts("cat_chicken", 0, 8);
    }

    @Test
    @DisplayName("2. GET /api/v1/products/{id} trả về ApiResponse<ProductResponseDto>")
    void testGetProductById() {
        when(productService.getProductById("prod_chk_1pc")).thenReturn(mockProduct);

        ResponseEntity<ApiResponse<ProductResponseDto>> response = productController.getProductById("prod_chk_1pc");

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("CK01", response.getBody().getData().getCode());
        verify(productService, times(1)).getProductById("prod_chk_1pc");
    }

    @Test
    @DisplayName("3. PUT /api/v1/products/{id} cập nhật thông tin trả về ApiResponse")
    void testUpdateProduct() {
        when(productService.updateProduct("prod_chk_1pc", mockProduct)).thenReturn(mockProduct);

        ResponseEntity<ApiResponse<ProductResponseDto>> response = productController.updateProduct("prod_chk_1pc", mockProduct);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Cập nhật sản phẩm thành công", response.getBody().getMessage());
        verify(productService, times(1)).updateProduct("prod_chk_1pc", mockProduct);
    }

    @Test
    @DisplayName("4. PATCH /api/v1/products/{id}/stock bật tắt tồn kho trả về ApiResponse")
    void testToggleStock() {
        mockProduct.setInStock(false);
        when(productService.toggleStock("prod_chk_1pc")).thenReturn(mockProduct);

        ResponseEntity<ApiResponse<ProductResponseDto>> response = productController.toggleStock("prod_chk_1pc");

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Cập nhật kho thành công", response.getBody().getMessage());
        assertFalse(response.getBody().getData().getInStock());
        verify(productService, times(1)).toggleStock("prod_chk_1pc");
    }
}
