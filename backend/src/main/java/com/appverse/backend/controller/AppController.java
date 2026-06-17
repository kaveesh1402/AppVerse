package com.appverse.backend.controller;

import com.appverse.backend.dto.AppDTO;
import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.service.AppService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for app marketplace operations.
 * Public endpoints allow unauthenticated access.
 * Developer endpoints require DEVELOPER role.
 */
@Slf4j
@RestController
@RequestMapping("/api/apps")
@RequiredArgsConstructor
@Tag(name = "Apps", description = "App marketplace — browse, search, publish, and manage apps")
public class AppController {

    private final AppService appService;

    // ── PUBLIC APIs ──────────────────────────────────────────────────────────

    @Operation(summary = "Get all apps", description = "Returns a list of all apps in the marketplace")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Apps retrieved successfully")
    })
    @GetMapping("/public/all")
    public ResponseEntity<List<AppDTO>> getAllApps() {
        log.debug("GET /api/apps/public/all");
        return ResponseEntity.ok(appService.getAllApps());
    }

    @Operation(summary = "Get apps by category")
    @GetMapping("/public/category/{category}")
    public ResponseEntity<List<AppDTO>> getAppsByCategory(@PathVariable String category) {
        log.debug("GET /api/apps/public/category/{}", category);
        return ResponseEntity.ok(appService.getAppsByCategory(category));
    }

    @Operation(summary = "Search apps by name")
    @GetMapping("/public/search")
    public ResponseEntity<List<AppDTO>> searchApps(@RequestParam String query) {
        log.debug("GET /api/apps/public/search?query={}", query);
        return ResponseEntity.ok(appService.searchApps(query));
    }

    @Operation(summary = "Get top 10 trending apps by download count")
    @GetMapping("/public/trending")
    public ResponseEntity<List<AppDTO>> getTrendingApps() {
        log.debug("GET /api/apps/public/trending");
        return ResponseEntity.ok(appService.getTrendingApps());
    }

    @Operation(summary = "Get a specific app by ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "App found"),
            @ApiResponse(responseCode = "404", description = "App not found")
    })
    @GetMapping("/public/{id}")
    public ResponseEntity<AppDTO> getAppDetails(@PathVariable Long id) {
        log.debug("GET /api/apps/public/{}", id);
        return ResponseEntity.ok(appService.getAppById(id));
    }

    // ── DEVELOPER APIs ───────────────────────────────────────────────────────

    @Operation(summary = "Get developer's own apps", security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/developer/my-apps")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<List<AppDTO>> getMyApps(@AuthenticationPrincipal UserDetails userDetails) {
        log.debug("GET /api/apps/developer/my-apps by '{}'", userDetails.getUsername());
        return ResponseEntity.ok(appService.getMyApps(userDetails.getUsername()));
    }

    @Operation(summary = "Publish a new app", security = @SecurityRequirement(name = "bearerAuth"))
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "App published successfully"),
            @ApiResponse(responseCode = "400", description = "Validation failed"),
            @ApiResponse(responseCode = "403", description = "Access denied — DEVELOPER role required")
    })
    @PostMapping("/developer/upload")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<AppDTO> uploadApp(
            @Valid @RequestBody AppDTO appDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("POST /api/apps/developer/upload by '{}'", userDetails.getUsername());
        AppDTO created = appService.createApp(appDTO, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @Operation(summary = "Update an existing app", security = @SecurityRequirement(name = "bearerAuth"))
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "App updated successfully"),
            @ApiResponse(responseCode = "403", description = "Only the owning developer can update this app"),
            @ApiResponse(responseCode = "404", description = "App not found")
    })
    @PutMapping("/developer/{id}")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<AppDTO> updateApp(
            @PathVariable Long id,
            @Valid @RequestBody AppDTO appDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("PUT /api/apps/developer/{} by '{}'", id, userDetails.getUsername());
        return ResponseEntity.ok(appService.updateApp(id, appDTO, userDetails.getUsername()));
    }

    @Operation(summary = "Delete an app", security = @SecurityRequirement(name = "bearerAuth"))
    @DeleteMapping("/developer/{id}")
    @PreAuthorize("hasRole('DEVELOPER') or hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> deleteApp(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("DELETE /api/apps/developer/{} by '{}'", id, userDetails.getUsername());
        appService.deleteApp(id, userDetails.getUsername());
        return ResponseEntity.ok(new MessageResponse("App deleted successfully!"));
    }
}
