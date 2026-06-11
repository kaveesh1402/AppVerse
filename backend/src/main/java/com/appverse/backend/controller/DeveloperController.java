package com.appverse.backend.controller;

import com.appverse.backend.entity.Analytics;
import com.appverse.backend.repository.AnalyticsRepository;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.DownloadRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/developer")
@PreAuthorize("hasRole('DEVELOPER')")
public class DeveloperController {

    @Autowired
    private AppRepository appRepository;
    
    @Autowired
    private DownloadRepository downloadRepository;
    
    @Autowired
    private AnalyticsRepository analyticsRepository;

    @GetMapping("/stats/{appId}")
    public ResponseEntity<?> getAppStats(@PathVariable Long appId) {
        long totalDownloads = downloadRepository.countByAppId(appId);
        Analytics analytics = analyticsRepository.findByAppId(appId).orElse(null);
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("appId", appId);
        stats.put("totalDownloads", totalDownloads);
        stats.put("revenue", analytics != null ? analytics.getRevenue() : 0.0);
        
        return ResponseEntity.ok(stats);
    }
}
