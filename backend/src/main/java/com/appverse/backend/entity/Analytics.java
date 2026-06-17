package com.appverse.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Analytics data aggregated per app (downloads, revenue, etc.).
 */
@Entity
@Table(name = "analytics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Analytics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Builder.Default
    private Long downloads = 0L;

    @Builder.Default
    private Double revenue = 0.0;

    @Builder.Default
    private Long pageViews = 0L;

    @UpdateTimestamp
    private LocalDateTime lastUpdated;

    // ── Relationships ────────────────────────────────────────────────────────

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id", nullable = false)
    private App app;
}
