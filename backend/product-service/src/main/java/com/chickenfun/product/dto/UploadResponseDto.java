package com.chickenfun.product.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UploadResponseDto {
    private String url;
    private String fileName;
    private long size;
    private String contentType;
    private String storageType; // "CLOUDFLARE_R2" or "LOCAL_FALLBACK"
}
