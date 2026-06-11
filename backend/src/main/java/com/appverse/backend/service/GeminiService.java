package com.appverse.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private static final String GEMINI_API_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=";

    // ── Sentiment Analysis ──────────────────────────────────────────────────
    public String analyzeSentiment(String reviewText) {
        String prompt = "Analyze the sentiment of this app review and respond with exactly one word from this list: " +
                "POSITIVE, NEGATIVE, NEUTRAL. Here is the review: " + reviewText;
        String result = callGemini(prompt).trim().toUpperCase();
        if (result.contains("POSITIVE")) return "POSITIVE";
        if (result.contains("NEGATIVE")) return "NEGATIVE";
        return "NEUTRAL";
    }

    // ── Fake Review Detection ───────────────────────────────────────────────
    public boolean detectFakeReview(String reviewText) {
        String prompt = "You are a fake review detector for an app marketplace. " +
                "Analyze this review and respond with exactly one word: FAKE or GENUINE. " +
                "A review is FAKE if it contains spam, excessive repeated words, is very short and meaningless, " +
                "or is clearly promotional without substance. Review: \"" + reviewText + "\"";
        String result = callGemini(prompt).trim().toUpperCase();
        return result.contains("FAKE");
    }

    // ── Rating Prediction ───────────────────────────────────────────────────
    public int predictRating(String reviewText) {
        String prompt = "Based on this app review text, predict the star rating (1 to 5) the user would give. " +
                "Respond with ONLY a single digit number between 1 and 5. Review: \"" + reviewText + "\"";
        String result = callGemini(prompt).trim();
        try {
            // Extract first digit found in response
            for (char c : result.toCharArray()) {
                if (c >= '1' && c <= '5') return Character.getNumericValue(c);
            }
        } catch (Exception ignored) {}
        return 3; // default neutral rating
    }

    // ── App Recommendations ─────────────────────────────────────────────────
    public String generateRecommendations(String userPreferences) {
        String prompt = "You are an intelligent app recommendation engine for a marketplace called AppVerse. " +
                "Based on these user preferences: " + userPreferences +
                ". Suggest 3 app categories they would most enjoy from this list: " +
                "Productivity, Design, Developer Tools, Finance, Education, Health & Fitness, Entertainment, Security, Weather, Media, Games. " +
                "Respond with exactly 3 categories separated by commas, nothing else.";
        return callGemini(prompt);
    }

    // ── Trending Insights ───────────────────────────────────────────────────
    public String analyzeTrending(String categoryData) {
        String prompt = "You are an AI analyst for an app marketplace. Here is the download data by category: " +
                categoryData + ". In 2-3 sentences, provide a brief trend analysis: which categories are dominant, " +
                "which are emerging, and one actionable insight for developers. Be concise and data-driven.";
        return callGemini(prompt);
    }

    // ── Core Gemini HTTP call ───────────────────────────────────────────────
    private String callGemini(String prompt) {
        if (apiKey == null || apiKey.isBlank() || apiKey.equals("default-key")) {
            return "API_KEY_MISSING";
        }
        try {
            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> parts = new HashMap<>();
            parts.put("text", prompt);
            Map<String, Object> contents = new HashMap<>();
            contents.put("parts", List.of(parts));
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", List.of(contents));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response =
                    restTemplate.postForEntity(GEMINI_API_URL + apiKey, request, Map.class);

            if (response.getBody() != null && response.getBody().containsKey("candidates")) {
                List<Map<String, Object>> candidates =
                        (List<Map<String, Object>>) response.getBody().get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                    List<Map<String, Object>> returnParts = (List<Map<String, Object>>) content.get("parts");
                    if (returnParts != null && !returnParts.isEmpty()) {
                        return String.valueOf(returnParts.get(0).get("text"));
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("[GeminiService] Error calling Gemini API: " + e.getMessage());
        }
        return "ERROR";
    }
}
