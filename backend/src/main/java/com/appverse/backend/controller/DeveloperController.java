package com.appverse.backend.controller;

import com.appverse.backend.dto.AppDTO;
import com.appverse.backend.dto.DownloadDTO;
import com.appverse.backend.repository.AnalyticsRepository;
import com.appverse.backend.service.AppService;
import com.appverse.backend.service.DownloadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST controller for developer-specific operations.
 * Provides analytics, download stats, and app management for developers.
 */
@Slf4j
@RestController
@RequestMapping("/api/developer")
@PreAuthorize("hasRole('DEVELOPER')")
@RequiredArgsConstructor
@Tag(name = "Developer", description = "Developer dashboard — app analytics and download statistics")
@SecurityRequirement(name = "bearerAuth")
public class DeveloperController {

    private final AppService appService;
    private final DownloadService downloadService;
    private final AnalyticsRepository analyticsRepository;

    @Operation(summary = "Get all apps published by the authenticated developer")
    @GetMapping("/my-apps")
    public ResponseEntity<List<AppDTO>> getMyApps(@AuthenticationPrincipal UserDetails userDetails) {
        log.debug("GET /api/developer/my-apps by '{}'", userDetails.getUsername());
        return ResponseEntity.ok(appService.getMyApps(userDetails.getUsername()));
    }

    @Operation(summary = "Get download and analytics stats for a specific app")
    @GetMapping("/stats/{appId}")
    public ResponseEntity<Map<String, Object>> getAppStats(
            @PathVariable Long appId,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.debug("GET /api/developer/stats/{} by '{}'", appId, userDetails.getUsername());

        long totalDownloads = downloadService.countDownloadsByAppId(appId);
        var analytics = analyticsRepository.findByAppId(appId).orElse(null);

        Map<String, Object> stats = new HashMap<>();
        stats.put("appId", appId);
        stats.put("totalDownloads", totalDownloads);
        stats.put("revenue", analytics != null ? analytics.getRevenue() : 0.0);
        stats.put("pageViews", analytics != null ? analytics.getPageViews() : 0L);

        return ResponseEntity.ok(stats);
    }

    @Operation(summary = "Get all download records for a specific app")
    @GetMapping("/downloads/{appId}")
    public ResponseEntity<List<DownloadDTO>> getDownloadsForApp(@PathVariable Long appId) {
        log.debug("GET /api/developer/downloads/{}", appId);
        return ResponseEntity.ok(downloadService.getDownloadsByAppId(appId));
    }
}
