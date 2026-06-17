package com.appverse.backend.controller;

import com.appverse.backend.dto.ReviewDTO;
import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for review operations.
 * Supports reading reviews publicly and submitting/deleting with authentication.
 */
@Slf4j
@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "App reviews with AI-powered sentiment analysis and fake detection")
public class ReviewController {

    private final ReviewService reviewService;

    @Operation(summary = "Get all reviews for an app")
    @GetMapping("/app/{appId}")
    public ResponseEntity<List<ReviewDTO>> getReviewsForApp(@PathVariable Long appId) {
        log.debug("GET /api/reviews/app/{}", appId);
        return ResponseEntity.ok(reviewService.getReviewsByAppId(appId));
    }

    @Operation(summary = "Submit a new review with AI analysis",
            description = "Runs sentiment analysis, fake detection, and rating prediction via Gemini AI",
            security = @SecurityRequirement(name = "bearerAuth"))
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Review submitted and analyzed"),
            @ApiResponse(responseCode = "400", description = "Validation failed"),
            @ApiResponse(responseCode = "404", description = "App or User not found")
    })
    @PostMapping("/add")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ReviewDTO> addReview(@Valid @RequestBody ReviewDTO reviewDTO) {
        log.info("POST /api/reviews/add — app ID: {}", reviewDTO.getAppIdRequest());
        ReviewDTO saved = reviewService.submitReview(reviewDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @Operation(summary = "Delete a review (owner or admin)",
            security = @SecurityRequirement(name = "bearerAuth"))
    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<MessageResponse> deleteReview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("DELETE /api/reviews/{} by '{}'", id, userDetails.getUsername());
        reviewService.deleteReview(id, userDetails.getUsername());
        return ResponseEntity.ok(new MessageResponse("Review deleted successfully."));
    }
}
