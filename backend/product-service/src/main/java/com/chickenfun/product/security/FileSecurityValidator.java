package com.chickenfun.product.security;

import com.chickenfun.product.exception.AppException;
import com.chickenfun.product.exception.ErrorCode;
import lombok.Getter;
import lombok.Setter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Bộ kiểm tra bảo mật tệp tin tải lên (File Security Validator).
 * Ngăn chặn:
 * 1. Tệp tin vượt quá dung lượng cho phép (File Size Limit).
 * 2. Tấn công Path Traversal, Null Byte Injection, Double Extension.
 * 3. Chèn mã độc, tệp thực thi (Windows EXE/DLL, Linux ELF, Java Bytecode, Shell Scripts, Batch).
 * 4. Tấn công Polyglot Image nhúng Web Shell (PHP, JSP, ASP, Script Tags).
 * 5. Tệp tin giả mạo Content-Type không có chữ ký ảnh hợp lệ (Magic Bytes).
 */
@Slf4j
@Component
@Getter
@Setter
public class FileSecurityValidator {

    // Giới hạn dung lượng: Mặc định 5MB (5 * 1024 * 1024 bytes)
    @Value("${app.upload.max-file-size:5242880}")
    private long maxFileSizeBytes = 5 * 1024 * 1024L;

    // Whitelist định dạng ảnh hợp lệ
    public static final List<String> ALLOWED_EXTENSIONS = Arrays.asList(".jpg", ".jpeg", ".png", ".webp", ".gif");

    // Whitelist MIME type tương ứng
    public static final List<String> ALLOWED_CONTENT_TYPES = Arrays.asList(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    // Blacklist các đuôi tệp thực thi / script nguy hiểm (dùng để chặn double extension như shell.php.jpg)
    private static final List<String> DANGEROUS_EXTENSIONS = Arrays.asList(
            ".exe", ".bat", ".cmd", ".sh", ".bash", ".bin", ".elf",
            ".php", ".php3", ".php4", ".php5", ".phtml", ".pht",
            ".jsp", ".jspx", ".jsw", ".jsv", ".jspf",
            ".asp", ".aspx", ".ashx", ".asmx",
            ".cgi", ".pl", ".py", ".rb", ".jar", ".war", ".ear",
            ".vbs", ".vbe", ".wsf", ".wsh", ".scr", ".pif", ".msi",
            ".dll", ".so", ".dylib", ".com"
    );

    // Ký tự cấm trong tên file (ngăn chặn Path Traversal, Shell Characters, Null Byte)
    private static final Pattern ILLEGAL_CHARS_PATTERN = Pattern.compile(".*[\\x00/\\\\<>:\"|?*;&$`].*");

    // Chữ ký nhị phân (Magic Bytes) chuẩn của các định dạng ảnh:
    private static final byte[] JPEG_MAGIC = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
    private static final byte[] PNG_MAGIC = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
    private static final byte[] GIF87_MAGIC = new byte[]{'G', 'I', 'F', '8', '7', 'a'};
    private static final byte[] GIF89_MAGIC = new byte[]{'G', 'I', 'F', '8', '9', 'a'};

    // Chữ ký nhị phân của các tệp thực thi / mã độc nguy hiểm:
    private static final byte[] MZ_EXE_MAGIC = new byte[]{0x4D, 0x5A};                         // Windows PE Executable (MZ)
    private static final byte[] ELF_MAGIC = new byte[]{0x7F, 'E', 'L', 'F'};                   // Linux ELF Executable
    private static final byte[] CLASS_MAGIC = new byte[]{(byte) 0xCA, (byte) 0xFE, (byte) 0xBA, (byte) 0xBE}; // Java Class
    private static final byte[] SHEBANG_MAGIC = new byte[]{'#', '!'};                          // Linux Shell script
    private static final byte[] ZIP_MAGIC = new byte[]{0x50, 0x4B, 0x03, 0x04};                // Zip / Jar archive
    private static final byte[] PDF_MAGIC = new byte[]{'%', 'P', 'D', 'F'};                    // PDF Document

    // Danh sách từ khóa mã độc / script nhúng trong polyglot file
    private static final List<String> SCRIPT_PATTERNS = Arrays.asList(
            "<?php", "<?=", "<script", "<%", "system(", "passthru(", "shell_exec(", "exec(",
            "eval(", "base64_decode(", "cmd.exe", "powershell", "/bin/sh", "/bin/bash"
    );

    /**
     * Xác thực toàn diện tính an toàn của tệp tải lên
     */
    public void validate(MultipartFile file) {
        // 1. Kiểm tra rỗng và kích thước
        validateSize(file);

        // 2. Kiểm tra tên tệp và phần mở rộng
        validateFileName(file.getOriginalFilename());

        // 3. Kiểm tra MIME Content-Type
        validateContentType(file.getContentType());

        // 4. Kiểm tra cấu trúc nhị phân (Magic Bytes), tệp thực thi và mã độc nhúng
        try {
            byte[] bytes = file.getBytes();
            validateContentSecurity(bytes, file.getOriginalFilename());
        } catch (IOException e) {
            log.error("Không thể đọc luồng dữ liệu tệp: {}", e.getMessage());
            throw new AppException(ErrorCode.UPLOAD_FAILED, "Lỗi đọc dữ liệu tệp tải lên: " + e.getMessage());
        }
    }

    /**
     * Kiểm tra dung lượng tệp tin
     */
    public void validateSize(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() == 0) {
            throw new AppException(ErrorCode.FILE_EMPTY);
        }

        if (file.getSize() > maxFileSizeBytes) {
            long maxMb = maxFileSizeBytes / (1024 * 1024);
            throw new AppException(ErrorCode.FILE_SIZE_EXCEEDED,
                    "Kích thước tệp (" + (file.getSize() / 1024) + " KB) vượt quá giới hạn cho phép (" + maxMb + " MB)");
        }
    }

    /**
     * Kiểm tra tên tệp, ngăn chặn Path Traversal và Double Extension nguy hiểm
     */
    public void validateFileName(String originalFilename) {
        if (originalFilename == null || originalFilename.trim().isBlank()) {
            throw new AppException(ErrorCode.FILE_NAME_INVALID, "Tên tệp tin không được để trống");
        }

        String fileName = originalFilename.trim();

        // Chặn Path Traversal (../, ..\, /)
        if (fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            log.warn("Cảnh báo bảo mật: Phát hiện Path Traversal trong tên tệp: {}", fileName);
            throw new AppException(ErrorCode.FILE_NAME_INVALID, "Tên tệp chứa ký tự điều hướng thư mục bất hợp pháp");
        }

        // Chặn Null Byte
        if (fileName.indexOf('\0') != -1) {
            log.warn("Cảnh báo bảo mật: Phát hiện Null Byte trong tên tệp: {}", fileName);
            throw new AppException(ErrorCode.FILE_NAME_INVALID, "Tên tệp chứa ký tự null byte nguy hiểm");
        }

        // Chặn ký tự đặc biệt nguy hiểm
        if (ILLEGAL_CHARS_PATTERN.matcher(fileName).matches()) {
            log.warn("Cảnh báo bảo mật: Tên tệp chứa ký tự không an toàn: {}", fileName);
            throw new AppException(ErrorCode.FILE_NAME_INVALID, "Tên tệp chứa ký tự đặc biệt không được phép");
        }

        // Giới hạn độ dài tên tệp
        if (fileName.length() > 255) {
            throw new AppException(ErrorCode.FILE_NAME_INVALID, "Tên tệp vượt quá độ dài tối đa 255 ký tự");
        }

        // Kiểm tra phần mở rộng
        int lastDotIndex = fileName.lastIndexOf('.');
        if (lastDotIndex == -1 || lastDotIndex == fileName.length() - 1) {
            throw new AppException(ErrorCode.FILE_TYPE_INVALID, "Tệp tin phải có phần mở rộng hợp lệ (.jpg, .png, .webp, .gif)");
        }

        String ext = fileName.substring(lastDotIndex).toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new AppException(ErrorCode.FILE_TYPE_INVALID,
                    "Định dạng tệp '" + ext + "' không được hỗ trợ. Chỉ chấp nhận JPG, PNG, WebP, GIF");
        }

        // Chặn Double Extension (ví dụ: malware.php.jpg, trojan.exe.png, exploit.sh.gif)
        String nameWithoutLastExt = fileName.substring(0, lastDotIndex).toLowerCase(Locale.ROOT);
        for (String dangerousExt : DANGEROUS_EXTENSIONS) {
            if (nameWithoutLastExt.endsWith(dangerousExt) || nameWithoutLastExt.contains(dangerousExt + ".")) {
                log.warn("Cảnh báo bảo mật: Phát hiện tệp có đuôi kép nguy hiểm: {}", fileName);
                throw new AppException(ErrorCode.FILE_NAME_INVALID,
                        "Phát hiện tệp tin có phần mở rộng kép hoặc ngụy trang mã thực thi: " + dangerousExt);
            }
        }
    }

    /**
     * Kiểm tra MIME Content-Type
     */
    public void validateContentType(String contentType) {
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.trim().toLowerCase(Locale.ROOT))) {
            throw new AppException(ErrorCode.FILE_TYPE_INVALID,
                    "Content-Type '" + contentType + "' không hợp lệ. Chỉ chấp nhận image/jpeg, image/png, image/webp, image/gif");
        }
    }

    /**
     * Kiểm tra nội dung nhị phân (Magic Bytes), nhận diện file thực thi & mã độc nhúng
     */
    public void validateContentSecurity(byte[] bytes, String originalFilename) {
        if (bytes == null || bytes.length < 12) {
            throw new AppException(ErrorCode.FILE_TYPE_INVALID, "Tệp tin bị hỏng hoặc kích thước quá nhỏ để xác thực");
        }

        // 1. CHẶN DỨT KHOÁT CÁC CHỮ KÝ FILE THỰC THI (EXECUTABLE / MALWARE)
        if (startsWith(bytes, MZ_EXE_MAGIC)) {
            log.error("CẢNH BÁO BẢO MẬT NGHIÊM TRỌNG: Phát hiện tệp thực thi Windows (EXE/DLL) giả mạo tệp ảnh! Tên: {}", originalFilename);
            throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT, "Hệ thống từ chối tệp: Phát hiện chữ ký thực thi Windows (EXE/DLL)");
        }

        if (startsWith(bytes, ELF_MAGIC)) {
            log.error("CẢNH BÁO BẢO MẬT NGHIÊM TRỌNG: Phát hiện tệp thực thi Linux (ELF) giả mạo tệp ảnh! Tên: {}", originalFilename);
            throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT, "Hệ thống từ chối tệp: Phát hiện chữ ký thực thi Linux (ELF)");
        }

        if (startsWith(bytes, CLASS_MAGIC)) {
            log.error("CẢNH BÁO BẢO MẬT: Phát hiện mã nhị phân Java Class bytecode! Tên: {}", originalFilename);
            throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT, "Hệ thống từ chối tệp: Phát hiện mã thực thi Java bytecode");
        }

        if (startsWith(bytes, SHEBANG_MAGIC)) {
            log.error("CẢNH BÁO BẢO MẬT: Phát hiện Linux Shell script (Shebang #!)! Tên: {}", originalFilename);
            throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT, "Hệ thống từ chối tệp: Phát hiện script thực thi Linux");
        }

        if (startsWith(bytes, ZIP_MAGIC)) {
            log.error("CẢNH BÁO BẢO MẬT: Phát hiện gói nén ZIP/JAR archive giả mạo ảnh! Tên: {}", originalFilename);
            throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT, "Hệ thống từ chối tệp: Gói nén ZIP/JAR không được phép tải lên");
        }

        if (startsWith(bytes, PDF_MAGIC)) {
            log.error("CẢNH BÁO BẢO MẬT: Phát hiện tài liệu PDF giả mạo ảnh! Tên: {}", originalFilename);
            throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT, "Hệ thống từ chối tệp: Tài liệu PDF không được phép tải lên");
        }

        // 2. XÁC THỰC MAGIC BYTES CỦA CÁC ĐỊNH DẠNG ẢNH HỢP LỆ
        boolean isJpeg = startsWith(bytes, JPEG_MAGIC);
        boolean isPng = startsWith(bytes, PNG_MAGIC);
        boolean isGif = startsWith(bytes, GIF87_MAGIC) || startsWith(bytes, GIF89_MAGIC);
        boolean isWebp = isWebpFormat(bytes);

        if (!isJpeg && !isPng && !isGif && !isWebp) {
            log.warn("Tệp tải lên không khớp bất kỳ Magic Bytes ảnh hợp lệ nào. Tên: {}", originalFilename);
            throw new AppException(ErrorCode.FILE_TYPE_INVALID,
                    "Nội dung tệp không phải là hình ảnh hợp lệ (Magic Bytes không khớp JPG, PNG, WebP, GIF)");
        }

        // 3. QUÉT MÃ ĐỘC NHÚNG / WEB SHELL (POLYGLOT SCANNING)
        scanForEmbeddedMalware(bytes, originalFilename);

        // 4. KIỂM TRA TÍNH TOÀN VẸN CỦA DỮ LIỆU ĐỒ HỌA (RASTER IMAGE RENDERING)
        if (isJpeg || isPng || isGif) {
            verifyImageRendering(bytes, originalFilename);
        }
    }

    /**
     * Nhận diện cấu trúc WebP (RIFF .... WEBP)
     */
    private boolean isWebpFormat(byte[] bytes) {
        if (bytes.length < 12) {
            return false;
        }
        return bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
    }

    /**
     * Quét nội dung tệp tìm kiếm các đoạn mã thực thi nhúng (Web shell, Script tags, command injection)
     */
    private void scanForEmbeddedMalware(byte[] bytes, String originalFilename) {
        // Quét 4096 bytes đầu và 4096 bytes cuối của tệp
        int headLength = Math.min(bytes.length, 4096);
        String headContent = new String(bytes, 0, headLength, StandardCharsets.ISO_8859_1).toLowerCase(Locale.ROOT);

        for (String pattern : SCRIPT_PATTERNS) {
            if (headContent.contains(pattern)) {
                log.error("CẢNH BÁO BẢO MẬT: Phát hiện mã độc/script '{}' trong phần đầu tệp! Tên: {}", pattern, originalFilename);
                throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT,
                        "Hệ thống từ chối tệp: Phát hiện mã độc hoặc script thực thi nhúng trong tệp tin (" + pattern + ")");
            }
        }

        if (bytes.length > 4096) {
            int tailStart = Math.max(0, bytes.length - 4096);
            int tailLength = bytes.length - tailStart;
            String tailContent = new String(bytes, tailStart, tailLength, StandardCharsets.ISO_8859_1).toLowerCase(Locale.ROOT);

            for (String pattern : SCRIPT_PATTERNS) {
                if (tailContent.contains(pattern)) {
                    log.error("CẢNH BÁO BẢO MẬT: Phát hiện mã độc/script '{}' trong phần đuôi tệp! Tên: {}", pattern, originalFilename);
                    throw new AppException(ErrorCode.FILE_MALICIOUS_CONTENT,
                        "Hệ thống từ chối tệp: Phát hiện mã độc hoặc script thực thi nhúng trong tệp tin (" + pattern + ")");
                }
            }
        }
    }

    /**
     * Thử giải mã ảnh bằng ImageIO để đảm bảo dữ liệu đồ họa là hợp lệ và không bị can thiệp
     */
    private void verifyImageRendering(byte[] bytes, String originalFilename) {
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
            if (image == null || image.getWidth() <= 0 || image.getHeight() <= 0) {
                log.warn("ImageIO không thể render được hình ảnh từ dữ liệu tệp: {}", originalFilename);
                throw new AppException(ErrorCode.FILE_TYPE_INVALID,
                        "Tệp ảnh bị lỗi cấu trúc hoặc không thể giải mã dữ liệu điểm ảnh hợp lệ");
            }
        } catch (IOException e) {
            log.warn("Lỗi khi giải mã ảnh qua ImageIO: {}", e.getMessage());
            throw new AppException(ErrorCode.FILE_TYPE_INVALID, "Tệp ảnh bị lỗi cấu trúc: " + e.getMessage());
        }
    }

    private static boolean startsWith(byte[] array, byte[] prefix) {
        if (array.length < prefix.length) {
            return false;
        }
        for (int i = 0; i < prefix.length; i++) {
            if (array[i] != prefix[i]) {
                return false;
            }
        }
        return true;
    }
}
