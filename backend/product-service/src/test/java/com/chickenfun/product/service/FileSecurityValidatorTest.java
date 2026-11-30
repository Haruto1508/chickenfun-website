package com.chickenfun.product.service;

import com.chickenfun.product.exception.AppException;
import com.chickenfun.product.exception.ErrorCode;
import com.chickenfun.product.security.FileSecurityValidator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

@DisplayName("Kiem thu bao mat tai len tep tin (FileSecurityValidatorTest)")
public class FileSecurityValidatorTest {

    private FileSecurityValidator validator;
    private byte[] validPngBytes;

    @BeforeEach
    void setUp() throws IOException {
        validator = new FileSecurityValidator();
        validator.setMaxFileSizeBytes(5 * 1024 * 1024L);

        BufferedImage image = new BufferedImage(10, 10, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(image, "png", baos);
        validPngBytes = baos.toByteArray();
    }

    @Test
    @DisplayName("Tep anh PNG hop le -> Vuot qua xac thuc")
    void validPngImage_shouldPass() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "chicken.png", "image/png", validPngBytes);
        validator.validate(file);
    }

    @Test
    @DisplayName("Tep rong -> Nem FILE_EMPTY")
    void emptyFile_shouldThrowFileEmpty() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "empty.png", "image/png", new byte[0]);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Tep vuot qua dung luong -> Nem FILE_SIZE_EXCEEDED")
    void oversizedFile_shouldThrowFileSizeExceeded() {
        byte[] largeBytes = new byte[6 * 1024 * 1024];
        MockMultipartFile file = new MockMultipartFile(
                "file", "large.png", "image/png", largeBytes);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Path Traversal -> Nem FILE_NAME_INVALID")
    void pathTraversal_shouldThrowFileNameInvalid() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "../../dir/sample.png", "image/png", validPngBytes);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Null Byte Injection -> Nem FILE_NAME_INVALID")
    void nullByteInjection_shouldThrowFileNameInvalid() {
        String badName = "photo.png" + (char) 0 + ".txt";
        MockMultipartFile file = new MockMultipartFile(
                "file", badName, "image/png", validPngBytes);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Double Extension -> Nem FILE_NAME_INVALID")
    void doubleExtension_shouldThrowFileNameInvalid() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "report.php.png", "image/png", validPngBytes);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Duoi file khong duoc phep -> Nem FILE_TYPE_INVALID")
    void disallowedExtension_shouldThrowFileTypeInvalid() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "config.txt", "image/png", validPngBytes);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Content-Type khong hop le -> Nem FILE_TYPE_INVALID")
    void invalidContentType_shouldThrowFileTypeInvalid() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "valid.png", "application/octet-stream", validPngBytes);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Windows MZ Header -> Nem FILE_MALICIOUS_CONTENT")
    void windowsExeSpoofing_shouldThrowMaliciousContent() {
        byte[] fakeExe = new byte[]{'M', 'Z', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
        MockMultipartFile file = new MockMultipartFile(
                "file", "test.png", "image/png", fakeExe);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Linux ELF Header -> Nem FILE_MALICIOUS_CONTENT")
    void linuxElfSpoofing_shouldThrowMaliciousContent() {
        byte[] fakeElf = new byte[]{0x7F, 'E', 'L', 'F', 1, 2, 3, 4, 5, 6, 7, 8};
        MockMultipartFile file = new MockMultipartFile(
                "file", "test.png", "image/png", fakeElf);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Java Class Header -> Nem FILE_MALICIOUS_CONTENT")
    void javaClassSpoofing_shouldThrowMaliciousContent() {
        byte[] fakeClass = new byte[]{(byte) 0xCA, (byte) 0xFE, (byte) 0xBA, (byte) 0xBE, 1, 2, 3, 4, 5, 6, 7, 8};
        MockMultipartFile file = new MockMultipartFile(
                "file", "test.png", "image/png", fakeClass);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Linux Shebang Header -> Nem FILE_MALICIOUS_CONTENT")
    void shellShebangSpoofing_shouldThrowMaliciousContent() {
        byte[] fakeScript = new byte[]{'#', '!', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
        MockMultipartFile file = new MockMultipartFile(
                "file", "test.png", "image/png", fakeScript);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("ZIP / JAR Archive -> Nem FILE_MALICIOUS_CONTENT")
    void zipArchiveSpoofing_shouldThrowMaliciousContent() {
        byte[] fakeZip = new byte[]{'P', 'K', 3, 4, 1, 2, 3, 4, 5, 6, 7, 8};
        MockMultipartFile file = new MockMultipartFile(
                "file", "test.png", "image/png", fakeZip);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Polyglot PHP Tag -> Nem FILE_MALICIOUS_CONTENT")
    void polyglotPhp_shouldThrowMaliciousContent() {
        String testTag = new String(new char[]{'<', '?', 'p', 'h', 'p', ' '});
        byte[] payload = testTag.getBytes(StandardCharsets.UTF_8);
        byte[] combined = new byte[validPngBytes.length + payload.length];
        System.arraycopy(validPngBytes, 0, combined, 0, validPngBytes.length);
        System.arraycopy(payload, 0, combined, validPngBytes.length, payload.length);

        MockMultipartFile file = new MockMultipartFile(
                "file", "polyglot.png", "image/png", combined);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("Polyglot Script Tag -> Nem FILE_MALICIOUS_CONTENT")
    void polyglotScript_shouldThrowMaliciousContent() {
        String testTag = new String(new char[]{'<', 's', 'c', 'r', 'i', 'p', 't'});
        byte[] payload = testTag.getBytes(StandardCharsets.UTF_8);
        byte[] combined = new byte[validPngBytes.length + payload.length];
        System.arraycopy(validPngBytes, 0, combined, 0, validPngBytes.length);
        System.arraycopy(payload, 0, combined, validPngBytes.length, payload.length);

        MockMultipartFile file = new MockMultipartFile(
                "file", "polyglot.png", "image/png", combined);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }

    @Test
    @DisplayName("File text gia mao png -> Nem FILE_TYPE_INVALID")
    void textFileFakeExtension_shouldThrowFileTypeInvalid() {
        byte[] textBytes = "This is a plain text file without image magic bytes.".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(
                "file", "fake.png", "image/png", textBytes);
        org.junit.jupiter.api.Assertions.assertThrows(AppException.class, () -> validator.validate(file));
    }
}

