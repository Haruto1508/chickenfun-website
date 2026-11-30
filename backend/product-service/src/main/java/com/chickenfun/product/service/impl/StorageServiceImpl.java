package com.chickenfun.product.service.impl;

import com.chickenfun.product.dto.UploadResponseDto;
import com.chickenfun.product.exception.AppException;
import com.chickenfun.product.exception.ErrorCode;
import com.chickenfun.product.security.FileSecurityValidator;
import com.chickenfun.product.service.StorageService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.net.MalformedURLException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class StorageServiceImpl implements StorageService {

    private final FileSecurityValidator fileSecurityValidator;

    @Value("${app.r2.account-id:}")
    private String accountId;

    @Value("${app.r2.access-key-id:}")
    private String accessKeyId;

    @Value("${app.r2.secret-access-key:}")
    private String secretAccessKey;

    @Value("${app.r2.bucket-name:}")
    private String bucketName;

    @Value("${app.r2.public-url:}")
    private String publicUrl;

    private S3Client s3Client;
    private boolean isR2Active = false;
    private final Path localUploadRoot = Paths.get("uploads");

    @PostConstruct
    public void init() {
        if (accountId != null && !accountId.isBlank() &&
                accessKeyId != null && !accessKeyId.isBlank() &&
                secretAccessKey != null && !secretAccessKey.isBlank() &&
                bucketName != null && !bucketName.isBlank()) {
            try {
                URI endpoint = URI.create("https://" + accountId.trim() + ".r2.cloudflarestorage.com");
                AwsBasicCredentials credentials = AwsBasicCredentials.create(accessKeyId.trim(), secretAccessKey.trim());
                this.s3Client = S3Client.builder()
                        .endpointOverride(endpoint)
                        .credentialsProvider(StaticCredentialsProvider.create(credentials))
                        .region(Region.of("auto"))
                        .build();
                this.isR2Active = true;
                log.info("Cloudflare R2 Object Storage is ACTIVATED for bucket: {}", bucketName);
            } catch (Exception e) {
                log.warn("Failed to initialize Cloudflare R2 S3 Client, falling back to local storage: {}", e.getMessage());
                this.isR2Active = false;
            }
        } else {
            log.info("Cloudflare R2 credentials not fully provided. Using local storage fallback.");
            this.isR2Active = false;
        }

        try {
            if (!Files.exists(localUploadRoot)) {
                Files.createDirectories(localUploadRoot);
            }
        } catch (IOException e) {
            log.error("Could not initialize local upload storage folder: {}", e.getMessage());
        }
    }

    @Override
    public UploadResponseDto uploadFile(MultipartFile file, String folder) {
        // 1. Kiểm tra bảo mật toàn diện: Dung lượng, Tên tệp, MIME, Magic Bytes, Chống file thực thi & mã độc
        fileSecurityValidator.validate(file);

        String cleanFolder = (folder != null && !folder.isBlank())
                ? folder.trim().replaceAll("[^a-zA-Z0-9_-]", "")
                : "products";
        if (cleanFolder.isBlank()) {
            cleanFolder = "products";
        }

        String extension = getFileExtension(file.getOriginalFilename());
        String uniqueFileName = UUID.randomUUID().toString().replace("-", "").substring(0, 16) + "_" + System.currentTimeMillis() + extension;
        String objectKey = cleanFolder + "/" + uniqueFileName;
        String contentType = file.getContentType();

        if (isR2Active && s3Client != null) {
            try {
                PutObjectRequest putRequest = PutObjectRequest.builder()
                        .bucket(bucketName)
                        .key(objectKey)
                        .contentType(contentType)
                        .build();

                s3Client.putObject(putRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

                String fileUrl;
                if (publicUrl != null && !publicUrl.isBlank()) {
                    String base = publicUrl.trim().replaceAll("/+$", "");
                    fileUrl = base + "/" + objectKey;
                } else {
                    fileUrl = "https://" + bucketName + ".r2.dev/" + objectKey;
                }

                log.info("Successfully uploaded file to Cloudflare R2: {}", fileUrl);

                return UploadResponseDto.builder()
                        .url(fileUrl)
                        .fileName(uniqueFileName)
                        .size(file.getSize())
                        .contentType(contentType)
                        .storageType("CLOUDFLARE_R2")
                        .build();
            } catch (Exception e) {
                log.error("Cloudflare R2 upload error: {}. Falling back to local storage.", e.getMessage(), e);
            }
        }

        // Fallback to local file storage
        try {
            Path targetDir = localUploadRoot.resolve(cleanFolder);
            if (!Files.exists(targetDir)) {
                Files.createDirectories(targetDir);
            }
            Path targetFile = targetDir.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);

            String localUrl = "/api/v1/uploads/files/" + cleanFolder + "/" + uniqueFileName;
            log.info("Successfully saved file to Local Storage: {}", localUrl);

            return UploadResponseDto.builder()
                    .url(localUrl)
                    .fileName(uniqueFileName)
                    .size(file.getSize())
                    .contentType(contentType)
                    .storageType("LOCAL_FALLBACK")
                    .build();
        } catch (IOException e) {
            log.error("Failed to store file locally: {}", e.getMessage(), e);
            throw new AppException(ErrorCode.UPLOAD_FAILED, "Lỗi khi lưu trữ hình ảnh: " + e.getMessage());
        }
    }

    @Override
    public Resource loadLocalFile(String folder, String filename) {
        if (filename == null || filename.contains("..") || filename.contains("/") || filename.contains("\\") || filename.contains("\0")) {
            throw new AppException(ErrorCode.PRODUCT_NOT_FOUND, "Đường dẫn tệp tin không hợp lệ");
        }
        try {
            String cleanFolder = folder.replaceAll("[^a-zA-Z0-9_-]", "");
            String cleanFileName = Paths.get(filename).getFileName().toString();
            Path filePath = localUploadRoot.resolve(cleanFolder).resolve(cleanFileName);
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new AppException(ErrorCode.PRODUCT_NOT_FOUND, "Không tìm thấy tệp tin: " + filename);
            }
        } catch (MalformedURLException e) {
            throw new AppException(ErrorCode.PRODUCT_NOT_FOUND, "Đường dẫn tệp tin không hợp lệ");
        }
    }

    @Override
    public void deleteFile(String fileUrl) {
        log.info("Requested deletion of file: {}", fileUrl);
    }

    private String getFileExtension(String fileName) {
        if (fileName == null || !fileName.contains(".")) {
            return ".jpg";
        }
        return fileName.substring(fileName.lastIndexOf(".")).toLowerCase();
    }
}
