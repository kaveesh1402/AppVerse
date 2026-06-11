package com.appverse.backend.controller;

import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.entity.App;
import com.appverse.backend.entity.Download;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.ResourceNotFoundException;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.DownloadRepository;
import com.appverse.backend.repository.UserRepository;
import com.appverse.backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/downloads")
public class DownloadController {

    @Autowired
    private AppRepository appRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DownloadRepository downloadRepository;

    /**
     * Record a download for an app. Increments the downloadCount on the App
     * and creates a Download record linked to the authenticated user.
     */
    @PostMapping("/app/{appId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> recordDownload(@PathVariable Long appId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        App app = appRepository.findById(appId)
                .orElseThrow(() -> new ResourceNotFoundException("App not found with id: " + appId));

        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Persist download record
        Download download = Download.builder()
                .app(app)
                .user(user)
                .timestamp(LocalDateTime.now())
                .build();
        downloadRepository.save(download);

        // Increment download counter
        app.setDownloadCount((app.getDownloadCount() == null ? 0L : app.getDownloadCount()) + 1);
        appRepository.save(app);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Download recorded successfully");
        response.put("appId", appId);
        response.put("downloadCount", app.getDownloadCount());
        return ResponseEntity.ok(response);
    }

    /**
     * Get download count for a specific app (public).
     */
    @GetMapping("/app/{appId}/count")
    public ResponseEntity<?> getDownloadCount(@PathVariable Long appId) {
        long count = downloadRepository.countByAppId(appId);
        Map<String, Object> response = new HashMap<>();
        response.put("appId", appId);
        response.put("downloadCount", count);
        return ResponseEntity.ok(response);
    }
}
