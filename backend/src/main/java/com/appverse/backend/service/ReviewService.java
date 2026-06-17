package com.appverse.backend.service;

import com.appverse.backend.dto.ReviewDTO;

import java.util.List;

/**
 * Service interface for review management operations.
 */
public interface ReviewService {

    /** Get all reviews for a specific app */
    List<ReviewDTO> getReviewsByAppId(Long appId);

    /** Get all reviews written by a specific user */
    List<ReviewDTO> getReviewsByUserId(Long userId);

    /**
     * Submit a new review with AI-powered analysis.
     * @param reviewDTO  the review data (appIdRequest, userId, reviewText, rating)
     * @return enriched ReviewDTO with sentiment, isFake, predictedRating
     */
    ReviewDTO submitReview(ReviewDTO reviewDTO);

    /** Delete a review (admin or review owner) */
    void deleteReview(Long reviewId, String requestorEmail);
}
