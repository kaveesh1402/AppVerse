package com.appverse.backend.controller;

import com.appverse.backend.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    @Autowired
    private GeminiService geminiService;

    @GetMapping("/user")
    public ResponseEntity<?> getUserRecommendations(@RequestParam String preferences) {
        String recommendedCategories = geminiService.generateRecommendations(preferences);
        
        Map<String, String> response = new HashMap<>();
        response.put("recommendations", recommendedCategories);
        return ResponseEntity.ok(response);
    }
}
