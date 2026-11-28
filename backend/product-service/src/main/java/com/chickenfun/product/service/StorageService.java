package com.chickenfun.product.service;

import com.chickenfun.product.dto.UploadResponseDto;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface StorageService {
    UploadResponseDto uploadFile(MultipartFile file, String folder);
    Resource loadLocalFile(String folder, String filename);
    void deleteFile(String fileUrl);
}
