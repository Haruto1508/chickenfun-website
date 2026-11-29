package com.chickenfun.product.service;

import com.chickenfun.product.dto.MultiLangTextDto;
import com.chickenfun.product.dto.ProductResponseDto;
import com.chickenfun.product.entity.Product;
import com.chickenfun.product.exception.AppException;
import com.chickenfun.product.exception.ErrorCode;
import com.chickenfun.product.repository.ProductRepository;
import com.chickenfun.product.service.impl.ProductServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductServiceImpl productService;

    private Product product;

    @BeforeEach
    void setUp() {
        product = Product.builder()
                .id("prod_chk_1pc")
                .publicId("prd_chk_1pc_pub")
                .categoryId("cat_chicken")
                .code("CK01")
                .nameVi("1 Miếng Gà Rán Giòn Cay")
                .price(BigDecimal.valueOf(36000))
                .inStock(true)
                .build();
    }

    @Test
    @DisplayName("1. Lấy thông tin món ăn theo ID thành công")
    void testGetProductById_Success() {
        when(productRepository.findById("prod_chk_1pc")).thenReturn(Optional.of(product));

        ProductResponseDto dto = productService.getProductById("prod_chk_1pc");

        assertNotNull(dto);
        assertEquals("CK01", dto.getCode());
        assertEquals("1 Miếng Gà Rán Giòn Cay", dto.getName().getVi());
        assertTrue(dto.getInStock());
    }

    @Test
    @DisplayName("2. Bắt lỗi khi không tìm thấy món ăn với ID")
    void testGetProductById_NotFound() {
        when(productRepository.findById("unknown")).thenReturn(Optional.empty());

        AppException ex = assertThrows(AppException.class, () -> productService.getProductById("unknown"));
        assertEquals(ErrorCode.PRODUCT_NOT_FOUND, ex.getErrorCode());
    }

    @Test
    @DisplayName("3. Bật/Tắt trạng thái còn hàng/hết hàng (Toggle Stock)")
    void testToggleStock() {
        when(productRepository.findById("prod_chk_1pc")).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Ban đầu inStock = true -> Toggle thành false (Hết hàng)
        ProductResponseDto toggled1 = productService.toggleStock("prod_chk_1pc");
        assertFalse(toggled1.getInStock());

        // Toggle lại -> true (Còn hàng)
        ProductResponseDto toggled2 = productService.toggleStock("prod_chk_1pc");
        assertTrue(toggled2.getInStock());
    }

    @Test
    @DisplayName("4. Lấy danh sách sản phẩm theo danh mục (Filter by Category)")
    void testGetAllProducts_ByCategory() {
        when(productRepository.findByCategoryId("cat_chicken")).thenReturn(List.of(product));

        List<ProductResponseDto> list = productService.getAllProducts("cat_chicken");

        assertNotNull(list);
        assertEquals(1, list.size());
        assertEquals("CK01", list.get(0).getCode());
    }

    @Test
    @DisplayName("5. Cập nhật thông tin món ăn (Giá, Tên, Trạng thái)")
    void testUpdateProduct() {
        when(productRepository.findById("prod_chk_1pc")).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductResponseDto updateReq = ProductResponseDto.builder()
                .name(new MultiLangTextDto("1 Miếng Gà Rán Giòn Cay (Mới)", "1 Pc Crispy Chicken", "치킨 1조각"))
                .price(BigDecimal.valueOf(40000))
                .isSpicy(true)
                .build();

        ProductResponseDto updated = productService.updateProduct("prod_chk_1pc", updateReq);

        assertNotNull(updated);
        assertEquals("1 Miếng Gà Rán Giòn Cay (Mới)", updated.getName().getVi());
        assertEquals(BigDecimal.valueOf(40000), updated.getPrice());
    }

    @Test
    @DisplayName("6. Lấy danh sách món ăn phân trang trả về PageResponse với status 200")
    void testGetAllProductsPaged_Success() {
        org.springframework.data.domain.Page<Product> pagedProducts = new org.springframework.data.domain.PageImpl<>(
                List.of(product),
                org.springframework.data.domain.PageRequest.of(0, 8),
                1
        );

        when(productRepository.findAll(any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(pagedProducts);

        com.chickenfun.product.dto.PageResponse<ProductResponseDto> result = productService.getAllProductsPaged(
                null,
                org.springframework.data.domain.PageRequest.of(0, 8)
        );

        assertNotNull(result);
        assertEquals(200, result.getStatus(), "Status code phải là 200 OK");
        assertEquals("Success", result.getMessage());
        assertEquals(1, result.getContent().size());
        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getTotalPages());
        assertEquals(0, result.getPage());
        assertEquals(1, result.getPageNumber());
    }

    @Test
    @DisplayName("7. getAllProducts phân nhánh linh hoạt giữa phân trang và danh sách")
    void testGetAllProducts_Branching() {
        org.springframework.data.domain.Page<Product> paged = new org.springframework.data.domain.PageImpl<>(
                List.of(product),
                org.springframework.data.domain.PageRequest.of(0, 8),
                1
        );
        when(productRepository.findAll(any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(paged);

        Object pagedRes = productService.getAllProducts(null, 0, 8);
        assertInstanceOf(com.chickenfun.product.dto.PageResponse.class, pagedRes);

        when(productRepository.findAll()).thenReturn(List.of(product));
        Object unpagedRes = productService.getAllProducts(null, null, null);
        assertInstanceOf(List.class, unpagedRes);
    }
}
