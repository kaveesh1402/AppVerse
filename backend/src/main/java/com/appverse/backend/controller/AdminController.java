package com.appverse.backend.controller;

import com.appverse.backend.dto.AppDTO;
import com.appverse.backend.dto.UserDTO;
import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.DownloadRepository;
import com.appverse.backend.repository.ReviewRepository;
import com.appverse.backend.service.AppService;
import com.appverse.backend.service.GeminiService;
import com.appverse.backend.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * REST controller for admin-only operations.
 * All endpoints require ADMIN role.
 */
@Slf4j
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin dashboard — user management, app moderation, analytics")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final UserService userService;
    private final AppService appService;
    private final AppRepository appRepository;
    private final DownloadRepository downloadRepository;
    private final ReviewRepository reviewRepository;
    private final GeminiService geminiService;

    // ── Dashboard Stats ──────────────────────────────────────────────────────

    @Operation(summary = "Get admin dashboard statistics")
    @GetMapping("/dashboard/stats")
    public ResponseEntity<?> getDashboardStats() {
        log.info("Admin fetching dashboard stats");

        long totalUsers     = userService.getAllUsers().size();
        long totalApps      = appService.getAllApps().size();
        long totalDownloads = downloadRepository.count();
        long totalReviews   = reviewRepository.count();
        long fakeReviews    = reviewRepository.countByIsFake(true);
        double totalRevenue = totalDownloads * 0.99;

        // Build category download data for Gemini AI trending analysis
        Map<String, Long> catMap = new HashMap<>();
        appRepository.findAll().forEach(a ->
                catMap.merge(a.getCategory(),
                        a.getDownloadCount() == null ? 0L : a.getDownloadCount(), Long::sum));

        String categoryData = catMap.entrySet().stream()
                .map(e -> e.getKey() + "=" + e.getValue())
                .collect(Collectors.joining(", "));

        String trendingInsight = geminiService.analyzeTrending(categoryData);

        double avgRating = totalReviews > 0
                ? reviewRepository.findAll().stream()
                        .filter(r -> r.getRating() != null)
                        .mapToInt(r -> r.getRating())
                        .average().orElse(0.0)
                : 0.0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalApps", totalApps);
        stats.put("totalDownloads", totalDownloads);
        stats.put("totalReviews", totalReviews);
        stats.put("fakeReviews", fakeReviews);
        stats.put("totalRevenue", String.format("%.2f", totalRevenue));
        stats.put("trendingInsight", trendingInsight);
        stats.put("avgRating", String.format("%.1f", avgRating));
        stats.put("categoryBreakdown", catMap);

        return ResponseEntity.ok(stats);
    }

    // ── User Management ──────────────────────────────────────────────────────

    @Operation(summary = "Get all registered users")
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        log.info("Admin fetching all users");
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @Operation(summary = "Toggle user active/inactive status")
    @PatchMapping("/users/{id}/toggle-status")
    public ResponseEntity<UserDTO> toggleUserStatus(@PathVariable Long id) {
        log.info("Admin toggling status for user ID: {}", id);
        return ResponseEntity.ok(userService.toggleUserStatus(id));
    }

    @Operation(summary = "Delete a user account")
    @DeleteMapping("/users/{id}")
    public ResponseEntity<MessageResponse> deleteUser(@PathVariable Long id) {
        log.info("Admin deleting user ID: {}", id);
        userService.deleteUser(id);
        return ResponseEntity.ok(new MessageResponse("User deleted successfully."));
    }

    // ── App Moderation ───────────────────────────────────────────────────────

    @Operation(summary = "Get all apps (admin view)")
    @GetMapping("/apps")
    public ResponseEntity<List<AppDTO>> getAllApps() {
        log.info("Admin fetching all apps");
        return ResponseEntity.ok(appService.getAllApps());
    }

    @Operation(summary = "Toggle app active/inactive status")
    @PatchMapping("/apps/{id}/toggle-status")
    public ResponseEntity<AppDTO> toggleAppStatus(@PathVariable Long id) {
        log.info("Admin toggling status for app ID: {}", id);
        return ResponseEntity.ok(appService.toggleAppStatus(id));
    }

    @Operation(summary = "Delete an app (admin)")
    @DeleteMapping("/apps/{id}")
    public ResponseEntity<MessageResponse> deleteApp(@PathVariable Long id) {
        log.info("Admin deleting app ID: {}", id);
        // Use a fixed admin email marker for admin-initiated deletions
        appService.deleteApp(id, "admin@appverse.com");
        return ResponseEntity.ok(new MessageResponse("App deleted successfully."));
    }
}
