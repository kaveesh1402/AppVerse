package com.appverse.backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;

/**
 * DTO for Download entity.
 * Request: appId needed to record a download.
 * Response: full download record with metadata.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DownloadDTO {

    // ── Response fields ──────────────────────────────────────────────────────
    private Long id;
    private LocalDateTime downloadedAt;
    private String appName;
    private String appCategory;
    private String appVersion;
    private Long userId;
    private String userName;

    // ── Request fields ───────────────────────────────────────────────────────

    @NotNull(message = "App ID is required to record a download")
    private Long appId;
}
