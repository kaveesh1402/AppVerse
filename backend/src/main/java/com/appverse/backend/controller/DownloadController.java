package com.appverse.backend.controller;

import com.appverse.backend.dto.DownloadDTO;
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
 * REST controller for download operations.
 * Records user downloads and provides download statistics.
 */
@Slf4j
@RestController
@RequestMapping("/api/downloads")
@RequiredArgsConstructor
@Tag(name = "Downloads", description = "App download recording and statistics")
public class DownloadController {

    private final DownloadService downloadService;

    @Operation(summary = "Record a download for an app",
            description = "Records the download event and increments the app's download counter",
            security = @SecurityRequirement(name = "bearerAuth"))
    @PostMapping("/app/{appId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DownloadDTO> recordDownload(
            @PathVariable Long appId,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("POST /api/downloads/app/{} by '{}'", appId, userDetails.getUsername());
        DownloadDTO download = downloadService.recordDownload(appId, userDetails.getUsername());
        return ResponseEntity.ok(download);
    }

    @Operation(summary = "Get total download count for an app (public)")
    @GetMapping("/app/{appId}/count")
    public ResponseEntity<Map<String, Object>> getDownloadCount(@PathVariable Long appId) {
        log.debug("GET /api/downloads/app/{}/count", appId);
        long count = downloadService.countDownloadsByAppId(appId);
        Map<String, Object> response = new HashMap<>();
        response.put("appId", appId);
        response.put("downloadCount", count);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Get all downloads by the authenticated user",
            security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/my-downloads")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DownloadDTO>> getMyDownloads(@AuthenticationPrincipal UserDetails userDetails) {
        log.debug("GET /api/downloads/my-downloads by '{}'", userDetails.getUsername());
        return ResponseEntity.ok(downloadService.getMyDownloads(userDetails.getUsername()));
    }
}
