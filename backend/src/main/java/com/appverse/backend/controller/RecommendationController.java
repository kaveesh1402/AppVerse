package com.appverse.backend.controller;

import com.appverse.backend.dto.AppDTO;
import com.appverse.backend.service.AppService;
import com.appverse.backend.service.GeminiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * REST controller for AI-powered app recommendations.
 * Uses Gemini AI to analyze user preferences and suggest categories.
 */
@Slf4j
@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
@Tag(name = "Recommendations", description = "AI-powered app recommendations via Gemini")
public class RecommendationController {

    private final GeminiService geminiService;
    private final AppService appService;

    @Operation(summary = "Get AI-generated app recommendations based on user preferences",
            description = "Passes user preferences to Gemini AI and returns recommended app categories + matching apps",
            security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/user")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getUserRecommendations(@RequestParam String preferences) {
        log.info("AI recommendation requested for preferences: '{}'", preferences);

        String recommendedCategories = geminiService.generateRecommendations(preferences);
        log.debug("Gemini returned categories: {}", recommendedCategories);

        // Parse comma-separated categories
        List<String> categories = Arrays.stream(recommendedCategories.split(","))
                .map(String::trim)
                .filter(c -> !c.isBlank())
                .collect(Collectors.toList());

        // Fetch apps for each recommended category
        List<AppDTO> recommendedApps = categories.stream()
                .flatMap(cat -> appService.getAppsByCategory(cat).stream())
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("recommendedCategories", categories);
        response.put("recommendedApps", recommendedApps);
        response.put("aiInsight", "Based on your preferences, these categories match your interests.");

        return ResponseEntity.ok(response);
    }
}
