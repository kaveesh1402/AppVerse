package com.appverse.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Represents a user review for an app.
 * Enriched with AI-powered sentiment analysis, fake detection, and rating prediction.
 */
@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String reviewText;

    @Column(nullable = false)
    private Integer rating;

    /** AI-detected sentiment: POSITIVE, NEGATIVE, NEUTRAL */
    @Column(length = 10)
    private String sentiment;

    private Double confidenceScore;

    /** AI fake-review flag */
    @Builder.Default
    private Boolean isFake = false;

    /** AI-predicted rating (1–5 stars) */
    private Integer predictedRating;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // ── Relationships ────────────────────────────────────────────────────────

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id", nullable = false)
    private App app;
}
