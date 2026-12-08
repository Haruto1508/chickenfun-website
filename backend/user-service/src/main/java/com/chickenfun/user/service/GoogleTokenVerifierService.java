package com.chickenfun.user.service;

import com.chickenfun.user.exception.AppException;
import com.chickenfun.user.exception.ErrorCode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Service
@Slf4j
public class GoogleTokenVerifierService {

    @Value("${GOOGLE_CLIENT_ID:}")
    private String configuredClientId;

    private final RestTemplate restTemplate = new RestTemplate();

    @Getter
    @Builder
    @AllArgsConstructor
    public static class GoogleTokenPayload {
        private final String email;
        private final String name;
        private final String avatarUrl;
        private final String googleId;
    }

    public GoogleTokenPayload verifyIdToken(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            throw new AppException(ErrorCode.INVALID_GOOGLE_TOKEN);
        }

        try {
            String url = UriComponentsBuilder
                    .fromHttpUrl("https://oauth2.googleapis.com/tokeninfo")
                    .queryParam("id_token", idToken.trim())
                    .toUriString();

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<>() {}
            );

            Map<String, Object> body = response.getBody();
            if (!response.getStatusCode().is2xxSuccessful() || body == null) {
                throw new AppException(ErrorCode.INVALID_GOOGLE_TOKEN);
            }

            String email = body.get("email") != null ? String.valueOf(body.get("email")).trim().toLowerCase() : "";
            String emailVerified = body.get("email_verified") != null ? String.valueOf(body.get("email_verified")) : "false";
            String aud = body.get("aud") != null ? String.valueOf(body.get("aud")).trim() : "";

            if (email.isBlank() || !"true".equalsIgnoreCase(emailVerified)) {
                throw new AppException(ErrorCode.INVALID_GOOGLE_TOKEN, "Email Google chưa được xác thực");
            }

            if (configuredClientId != null && !configuredClientId.isBlank() && !configuredClientId.trim().equals(aud)) {
                log.warn("Google OAuth client_id mismatch: expected={}, actual={}", configuredClientId, aud);
                throw new AppException(ErrorCode.INVALID_GOOGLE_TOKEN, "Google Client ID không khớp");
            }

            String sub = body.get("sub") != null ? String.valueOf(body.get("sub")) : null;
            String name = body.get("name") != null ? String.valueOf(body.get("name")).trim() : null;
            String picture = body.get("picture") != null ? String.valueOf(body.get("picture")).trim() : null;

            return GoogleTokenPayload.builder()
                    .email(email)
                    .name(name)
                    .avatarUrl(picture)
                    .googleId(sub)
                    .build();
        } catch (AppException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Failed to verify Google ID token: {}", ex.getMessage());
            throw new AppException(ErrorCode.INVALID_GOOGLE_TOKEN);
        }
    }
}
