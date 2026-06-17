package com.appverse.backend.dto;

import lombok.*;

import java.time.LocalDateTime;

/**
 * DTO for User entity — used for admin/profile responses.
 * Password is intentionally excluded for security.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {

    private Long id;
    private String name;
    private String email;
    private String role;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private Integer totalApps;
    private Integer totalDownloads;
    private Integer totalReviews;
}
