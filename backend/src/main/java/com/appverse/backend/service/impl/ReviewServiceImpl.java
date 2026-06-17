package com.appverse.backend.service.impl;

import com.appverse.backend.dto.ReviewDTO;
import com.appverse.backend.entity.App;
import com.appverse.backend.entity.Review;
import com.appverse.backend.entity.Role;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.ResourceNotFoundException;
import com.appverse.backend.exception.UnauthorizedAccessException;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.ReviewRepository;
import com.appverse.backend.repository.UserRepository;
import com.appverse.backend.service.GeminiService;
import com.appverse.backend.service.ReviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of ReviewService.
 * Integrates with GeminiService for AI-powered sentiment analysis,
 * fake review detection, and rating prediction.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final AppRepository appRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;

    @Override
    public List<ReviewDTO> getReviewsByAppId(Long appId) {
        log.debug("Fetching reviews for app ID: {}", appId);
        return reviewRepository.findByAppId(appId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ReviewDTO> getReviewsByUserId(Long userId) {
        log.debug("Fetching reviews by user ID: {}", userId);
        return reviewRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ReviewDTO submitReview(ReviewDTO reviewDTO) {
        log.info("Submitting review for app ID: {} by user ID: {}",
                reviewDTO.getAppIdRequest(), reviewDTO.getUserId());

        App app = appRepository.findById(reviewDTO.getAppIdRequest())
                .orElseThrow(() -> new ResourceNotFoundException("App", "id", reviewDTO.getAppIdRequest()));

        User user = userRepository.findById(reviewDTO.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", reviewDTO.getUserId()));

        String reviewText = reviewDTO.getReviewText();

        // ── AI Analysis via Gemini (fault-tolerant: fallback if Gemini is unavailable) ─
        log.debug("Running AI analysis on review text for app: '{}'", app.getName());
        String sentiment;
        boolean isFake;
        int predictedRating;

        try {
            sentiment = geminiService.analyzeSentiment(reviewText);
        } catch (Exception e) {
            log.warn("Gemini sentiment analysis failed for app ID: {} — defaulting to NEUTRAL. Error: {}",
                    app.getId(), e.getMessage());
            sentiment = "NEUTRAL";
        }

        try {
            isFake = geminiService.detectFakeReview(reviewText);
        } catch (Exception e) {
            log.warn("Gemini fake detection failed for app ID: {} — defaulting to genuine. Error: {}",
                    app.getId(), e.getMessage());
            isFake = false;
        }

        try {
            predictedRating = geminiService.predictRating(reviewText);
        } catch (Exception e) {
            log.warn("Gemini rating prediction failed for app ID: {} — defaulting to submitted rating. Error: {}",
                    app.getId(), e.getMessage());
            predictedRating = reviewDTO.getRating(); // use the user's own rating as fallback
        }

        if (isFake) {
            log.warn("Fake review detected for app ID: {} by user ID: {}", app.getId(), user.getId());
        }

        Review review = Review.builder()
                .reviewText(reviewText)
                .rating(reviewDTO.getRating())
                .sentiment(sentiment)
                .confidenceScore(0.92)
                .isFake(isFake)
                .predictedRating(predictedRating)
                .app(app)
                .user(user)
                .build();

        Review saved = reviewRepository.save(review);
        log.info("Review ID: {} saved — Sentiment: {}, Predicted Rating: {}★, Fake: {}",
                saved.getId(), sentiment, predictedRating, isFake);
        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public void deleteReview(Long reviewId, String requestorEmail) {
        log.info("Deletion requested for review ID: {} by '{}'", reviewId, requestorEmail);
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));

        User requestor = userRepository.findByEmail(requestorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", requestorEmail));

        boolean isOwner = review.getUser() != null
                && review.getUser().getId().equals(requestor.getId());
        boolean isAdmin = requestor.getRole() == Role.ADMIN;

        if (!isOwner && !isAdmin) {
            log.warn("Unauthorized review delete attempt by '{}'", requestorEmail);
            throw new UnauthorizedAccessException("delete", "Review");
        }

        reviewRepository.delete(review);
        log.info("Review ID: {} deleted by '{}'", reviewId, requestorEmail);
    }

    // ── DTO Mapping ──────────────────────────────────────────────────────────

    public ReviewDTO mapToDTO(Review review) {
        return ReviewDTO.builder()
                .id(review.getId())
                .reviewText(review.getReviewText())
                .rating(review.getRating())
                .sentiment(review.getSentiment())
                .confidenceScore(review.getConfidenceScore())
                .isFake(review.getIsFake())
                .predictedRating(review.getPredictedRating())
                .userName(review.getUser() != null ? review.getUser().getName() : "Anonymous")
                .appId(review.getApp() != null ? review.getApp().getId() : null)
                .appName(review.getApp() != null ? review.getApp().getName() : "")
                .createdAt(review.getCreatedAt())
                .build();
    }
}
