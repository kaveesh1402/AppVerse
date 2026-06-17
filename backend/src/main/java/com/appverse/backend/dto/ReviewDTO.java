package com.appverse.backend.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * DTO for Review entity.
 * Used for both submitting reviews (request) and returning review data (response).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewDTO {

    // ── Response-only fields ─────────────────────────────────────────────────
    private Long id;
    private String sentiment;
    private Boolean isFake;
    private Integer predictedRating;
    private Double confidenceScore;
    private String userName;
    private Long appId;
    private String appName;
    private LocalDateTime createdAt;

    // ── Request fields (validated) ───────────────────────────────────────────

    @NotNull(message = "App ID is required")
    private Long appIdRequest;

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotBlank(message = "Review text is required")
    @Size(min = 10, max = 1000, message = "Review must be between 10 and 1000 characters")
    private String reviewText;

    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1 star")
    @Max(value = 5, message = "Rating must not exceed 5 stars")
    private Integer rating;
}
