package com.appverse.backend.controller;

import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.entity.User;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.DownloadRepository;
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
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppRepository appRepository;

    @Autowired
    private DownloadRepository downloadRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private GeminiService geminiService;

    // ── Dashboard Stats ──────────────────────────────────────────────────────
    @GetMapping("/dashboard/stats")
    public ResponseEntity<?> getDashboardStats() {
        long totalUsers     = userRepository.count();
        long totalApps      = appRepository.count();
        long totalDownloads = downloadRepository.count();
        long totalReviews   = reviewRepository.count();
        double totalRevenue = totalDownloads * 0.99;

        // Build category download data for trending analysis
        List<Object[]> rawApps = appRepository.findAll().stream()
                .map(a -> new Object[]{a.getCategory(), a.getDownloadCount()})
                .collect(Collectors.toList());

        Map<String, Long> catMap = new HashMap<>();
        appRepository.findAll().forEach(a -> catMap.merge(a.getCategory(),
                a.getDownloadCount() == null ? 0 : a.getDownloadCount(), Long::sum));

        String categoryData = catMap.entrySet().stream()
                .map(e -> e.getKey() + "=" + e.getValue())
                .collect(Collectors.joining(", "));

        String trendingInsight = geminiService.analyzeTrending(categoryData);

        double avgRating = totalReviews > 0 ? reviewRepository.findAll().stream().mapToInt(com.appverse.backend.entity.Review::getRating).average().orElse(0.0) : 0.0;
        double reviewsPerApp = totalApps > 0 ? (double) totalReviews / totalApps : 0.0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalApps", totalApps);
        stats.put("totalDownloads", totalDownloads);
        stats.put("totalReviews", totalReviews);
        stats.put("totalRevenue", totalRevenue);
        stats.put("trendingInsight", trendingInsight);
        stats.put("avgRating", avgRating);
        stats.put("reviewsPerApp", reviewsPerApp);
        return ResponseEntity.ok(stats);
    }

    // ── User Management ──────────────────────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream()
                .map(u -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", u.getId());
                    m.put("name", u.getName());
                    m.put("email", u.getEmail());
                    m.put("role", u.getRole().name());
                    return m;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<MessageResponse> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("User not found with id: " + id));
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("User deleted successfully"));
    }
}
