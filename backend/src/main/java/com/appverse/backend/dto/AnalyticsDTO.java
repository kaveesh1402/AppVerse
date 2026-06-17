package com.appverse.backend.dto;

import lombok.*;

import java.time.LocalDateTime;

/**
 * DTO for Analytics entity — response only.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDTO {

    private Long id;
    private Long appId;
    private String appName;
    private Long downloads;
    private Double revenue;
    private Long pageViews;
    private LocalDateTime lastUpdated;
}
