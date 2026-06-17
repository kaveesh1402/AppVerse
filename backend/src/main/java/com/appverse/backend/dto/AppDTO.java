package com.appverse.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

/**
 * DTO for App entity — used for both request (create/update) and response operations.
 * Validation annotations apply when used as request body.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppDTO {

    // ── Response-only fields (no validation needed) ──────────────────────────
    private Long id;
    private Long downloadCount;
    private Long developerId;
    private String developerName;
    private String iconEmoji;
    private String imageUrl;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private String sentiment;       // aggregated sentiment from reviews
    private Double avgRating;       // calculated average rating

    // ── Request fields (validated) ───────────────────────────────────────────

    @NotBlank(message = "App name is required")
    @Size(min = 2, max = 100, message = "App name must be between 2 and 100 characters")
    private String name;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    private String description;

    @NotBlank(message = "Category is required")
    @Size(max = 50, message = "Category must not exceed 50 characters")
    private String category;

    @NotBlank(message = "Version is required")
    @Size(max = 20, message = "Version must not exceed 20 characters")
    private String version;

    @Size(max = 2000, message = "Release notes must not exceed 2000 characters")
    private String releaseNotes;
}
