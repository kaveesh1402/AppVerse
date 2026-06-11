package com.appverse.backend.controller;

import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.entity.App;
import com.appverse.backend.entity.Review;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.ResourceNotFoundException;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.ReviewRepository;
import com.appverse.backend.repository.UserRepository;
import com.appverse.backend.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private AppRepository appRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GeminiService geminiService;

    @GetMapping("/app/{appId}")
    public ResponseEntity<List<Map<String, Object>>> getReviewsForApp(@PathVariable Long appId) {
        List<Map<String, Object>> reviews = reviewRepository.findByAppId(appId).stream()
                .map(r -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", r.getId());
                    m.put("reviewText", r.getReviewText());
                    m.put("rating", r.getRating());
                    m.put("sentiment", r.getSentiment());
                    m.put("confidenceScore", r.getConfidenceScore());
                    m.put("isFake", r.getIsFake());
                    m.put("predictedRating", r.getPredictedRating());
                    m.put("userName", r.getUser() != null ? r.getUser().getName() : "Anonymous");
                    return m;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(reviews);
    }

    @PostMapping("/add")
    @PreAuthorize("hasRole('USER') or hasRole('DEVELOPER') or hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> addReview(
            @RequestParam Long appId,
            @RequestParam Long userId,
            @RequestBody Review reviewRequest) {

        App app = appRepository.findById(appId)
                .orElseThrow(() -> new ResourceNotFoundException("App not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String reviewText = reviewRequest.getReviewText();

        // ── AI Analysis ──────────────────────────────────────────────────────
        String sentiment    = geminiService.analyzeSentiment(reviewText);
        boolean isFake      = geminiService.detectFakeReview(reviewText);
        int predictedRating = geminiService.predictRating(reviewText);

        Review review = Review.builder()
                .reviewText(reviewText)
                .rating(reviewRequest.getRating())
                .sentiment(sentiment)
                .confidenceScore(0.92)
                .isFake(isFake)
                .predictedRating(predictedRating)
                .app(app)
                .user(user)
                .build();

        reviewRepository.save(review);

        String msg = String.format(
                "Review submitted. Sentiment: %s | Predicted rating: %d★ | Fake: %s",
                sentiment, predictedRating, isFake ? "⚠️ Flagged" : "✅ Genuine");
        return ResponseEntity.ok(new MessageResponse(msg));
    }
}
