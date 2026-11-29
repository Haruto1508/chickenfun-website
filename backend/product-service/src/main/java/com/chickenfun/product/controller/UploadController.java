package com.chickenfun.product.controller;

import com.chickenfun.product.dto.UploadResponseDto;
import com.chickenfun.product.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/v1/uploads")
@RequiredArgsConstructor
public class UploadController {

    private final StorageService storageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("permitAll()")
    public ResponseEntity<com.chickenfun.product.dto.ApiResponse<UploadResponseDto>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "products") String folder) {
        return ResponseEntity.ok(com.chickenfun.product.dto.ApiResponse.ok(storageService.uploadFile(file, folder), "Tải tệp thành công"));
    }

    @GetMapping("/files/{folder}/{filename:.+}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<Resource> serveLocalFile(
            @PathVariable String folder,
            @PathVariable String filename) {
        Resource resource = storageService.loadLocalFile(folder, filename);
        MediaType mediaType = MediaTypeFactory.getMediaType(resource)
                .orElse(MediaType.APPLICATION_OCTET_STREAM);

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=" + TimeUnit.DAYS.toSeconds(30))
                .body(resource);
    }
}
