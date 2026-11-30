package com.chickenfun.product.service;

import com.chickenfun.product.dto.UploadResponseDto;
import com.chickenfun.product.exception.AppException;
import com.chickenfun.product.exception.ErrorCode;
import com.chickenfun.product.security.FileSecurityValidator;
import com.chickenfun.product.service.impl.StorageServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Kiểm thử dịch vụ lưu trữ (StorageServiceTest)")
class StorageServiceTest {

    @Mock
    private FileSecurityValidator fileSecurityValidator;

    @InjectMocks
    private StorageServiceImpl storageService;

    private byte[] validPngBytes;

    @BeforeEach
    void setUp() throws IOException {
        BufferedImage image = new BufferedImage(10, 10, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, "png", baos);
        validPngBytes = baos.toByteArray();
    }

    @Test
    @DisplayName("Upload tệp hợp lệ -> Gọi validator và lưu trữ thành công")
    void uploadFile_valid_shouldSucceed() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "chicken.png", "image/png", validPngBytes);

        doNothing().when(fileSecurityValidator).validate(file);

        UploadResponseDto response = storageService.uploadFile(file, "products");

        assertThat(response).isNotNull();
        assertThat(response.getFileName()).contains(".png");
        assertThat(response.getUrl()).contains("/api/v1/uploads/files/products/");
        verify(fileSecurityValidator, times(1)).validate(file);
    }

    @Test
    @DisplayName("Upload tệp bị validator từ chối -> Ném ngoại lệ tương ứng")
    void uploadFile_rejectedByValidator_shouldPropagateException() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "virus.exe", "application/x-msdownload", new byte[]{'M', 'Z', 1, 2, 3});

        doThrow(new AppException(ErrorCode.FILE_MALICIOUS_CONTENT, "Mã độc bị chặn"))
                .when(fileSecurityValidator).validate(file);

        assertThatThrownBy(() -> storageService.uploadFile(file, "products"))
                .isInstanceOf(AppException.class)
                .satisfies(ex -> assertThat(((AppException) ex).getErrorCode()).isEqualTo(ErrorCode.FILE_MALICIOUS_CONTENT));
    }

    @Test
    @DisplayName("loadLocalFile với Path Traversal -> Ném PRODUCT_NOT_FOUND")
    void loadLocalFile_pathTraversal_shouldThrow() {
        assertThatThrownBy(() -> storageService.loadLocalFile("products", "../../secret.txt"))
                .isInstanceOf(AppException.class)
                .satisfies(ex -> assertThat(((AppException) ex).getErrorCode()).isEqualTo(ErrorCode.PRODUCT_NOT_FOUND));
    }
}
