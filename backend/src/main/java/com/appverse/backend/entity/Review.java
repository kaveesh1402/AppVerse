package com.appverse.backend.entity;

import jakarta.persistence.*;
import lombok.*;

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
    
    @Column(length = 1000)
    private String reviewText;
    
    private Integer rating;
    private String sentiment;       // POSITIVE, NEGATIVE, NEUTRAL
    private Double confidenceScore;
    
    @Builder.Default
    private Boolean isFake = false; // AI fake review detection
    private Integer predictedRating; // AI predicted rating (1-5)
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id")
    private App app;
}
