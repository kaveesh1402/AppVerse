package com.appverse.backend.controller;

import com.appverse.backend.dto.AppDTO;
import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.entity.App;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.ResourceNotFoundException;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/apps")
public class AppController {

    @Autowired
    private AppRepository appRepository;

    @Autowired
    private UserRepository userRepository;

    // ── PUBLIC APIs ──────────────────────────────────────────────────────────

    @GetMapping("/public/all")
    public ResponseEntity<List<AppDTO>> getAllApps() {
        List<AppDTO> apps = appRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(apps);
    }

    @GetMapping("/public/category/{category}")
    public ResponseEntity<List<AppDTO>> getAppsByCategory(@PathVariable String category) {
        List<AppDTO> apps = appRepository.findByCategory(category).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(apps);
    }

    @GetMapping("/public/search")
    public ResponseEntity<List<AppDTO>> searchApps(@RequestParam String query) {
        List<AppDTO> apps = appRepository.findByNameContainingIgnoreCase(query).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(apps);
    }

    @GetMapping("/public/trending")
    public ResponseEntity<List<AppDTO>> getTrendingApps() {
        List<AppDTO> apps = appRepository.findTop10ByOrderByDownloadCountDesc().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(apps);
    }

    @GetMapping("/public/{id}")
    public ResponseEntity<AppDTO> getAppDetails(@PathVariable Long id) {
        App app = appRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("App not found with id: " + id));
        return ResponseEntity.ok(mapToDTO(app));
    }

    // ── DEVELOPER APIs ───────────────────────────────────────────────────────

    @PostMapping("/developer/upload")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<MessageResponse> uploadApp(@RequestBody AppDTO appDTO) {
        User developer = userRepository.findById(appDTO.getDeveloperId())
                .orElseThrow(() -> new ResourceNotFoundException("Developer not found"));

        App newApp = App.builder()
                .name(appDTO.getName())
                .description(appDTO.getDescription())
                .category(appDTO.getCategory())
                .version(appDTO.getVersion())
                .releaseNotes(appDTO.getReleaseNotes())
                .downloadCount(0L)
                .developer(developer)
                .build();

        appRepository.save(newApp);
        return ResponseEntity.ok(new MessageResponse("App published successfully!"));
    }

    @PutMapping("/developer/{id}")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<MessageResponse> updateApp(@PathVariable Long id, @RequestBody AppDTO appDTO) {
        App app = appRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("App not found"));

        app.setName(appDTO.getName());
        app.setDescription(appDTO.getDescription());
        app.setCategory(appDTO.getCategory());
        app.setVersion(appDTO.getVersion());
        if (appDTO.getReleaseNotes() != null) {
            app.setReleaseNotes(appDTO.getReleaseNotes());
        }

        appRepository.save(app);
        return ResponseEntity.ok(new MessageResponse("App updated successfully!"));
    }

    @DeleteMapping("/developer/{id}")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<MessageResponse> deleteApp(@PathVariable Long id) {
        App app = appRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("App not found"));

        appRepository.delete(app);
        return ResponseEntity.ok(new MessageResponse("App deleted successfully!"));
    }

    // ── MAPPING ──────────────────────────────────────────────────────────────

    private AppDTO mapToDTO(App app) {
        return AppDTO.builder()
                .id(app.getId())
                .name(app.getName())
                .description(app.getDescription())
                .category(app.getCategory())
                .version(app.getVersion())
                .releaseNotes(app.getReleaseNotes())
                .downloadCount(app.getDownloadCount())
                .developerId(app.getDeveloper() != null ? app.getDeveloper().getId() : null)
                .developerName(app.getDeveloper() != null ? app.getDeveloper().getName() : "AppVerse")
                .build();
    }
}
