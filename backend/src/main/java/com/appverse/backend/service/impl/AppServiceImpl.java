package com.appverse.backend.service.impl;

import com.appverse.backend.dto.AppDTO;
import com.appverse.backend.entity.App;
import com.appverse.backend.entity.Role;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.ResourceNotFoundException;
import com.appverse.backend.exception.UnauthorizedAccessException;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.UserRepository;
import com.appverse.backend.service.AppService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of AppService containing all business logic for app management.
 * Follows the Service Implementation pattern with full logging and transaction management.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AppServiceImpl implements AppService {

    private final AppRepository appRepository;
    private final UserRepository userRepository;

    // ── READ Operations ──────────────────────────────────────────────────────

    @Override
    public List<AppDTO> getAllApps() {
        log.debug("Fetching all active apps from marketplace");
        return appRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public AppDTO getAppById(Long id) {
        log.debug("Fetching app with ID: {}", id);
        App app = appRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("App", "id", id));
        return mapToDTO(app);
    }

    @Override
    public List<AppDTO> getAppsByCategory(String category) {
        log.debug("Fetching apps in category: {}", category);
        return appRepository.findByCategory(category)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppDTO> searchApps(String query) {
        log.debug("Searching apps with query: '{}'", query);
        return appRepository.findByNameContainingIgnoreCase(query)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppDTO> getTrendingApps() {
        log.debug("Fetching top 10 trending apps");
        return appRepository.findTop10ByOrderByDownloadCountDesc()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppDTO> getMyApps(String developerEmail) {
        log.debug("Fetching apps for developer: {}", developerEmail);
        User developer = findUserByEmail(developerEmail);
        return appRepository.findByDeveloperId(developer.getId())
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    // ── WRITE Operations ─────────────────────────────────────────────────────

    @Override
    @Transactional
    public AppDTO createApp(AppDTO appDTO, String developerEmail) {
        log.info("Developer '{}' is publishing a new app: '{}'", developerEmail, appDTO.getName());
        User developer = findUserByEmail(developerEmail);

        App app = App.builder()
                .name(appDTO.getName())
                .description(appDTO.getDescription())
                .category(appDTO.getCategory())
                .version(appDTO.getVersion())
                .releaseNotes(appDTO.getReleaseNotes())
                .iconEmoji(appDTO.getIconEmoji())
                .imageUrl(appDTO.getImageUrl())
                .downloadCount(0L)
                .isActive(true)
                .developer(developer)
                .build();

        App saved = appRepository.save(app);
        log.info("App '{}' (ID: {}) published successfully by '{}'", saved.getName(), saved.getId(), developerEmail);
        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public AppDTO updateApp(Long id, AppDTO appDTO, String developerEmail) {
        log.info("Developer '{}' is updating app ID: {}", developerEmail, id);
        App app = appRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("App", "id", id));

        User developer = findUserByEmail(developerEmail);
        // Only owning developer or admin can update
        boolean isOwner = app.getDeveloper() != null
                && app.getDeveloper().getId().equals(developer.getId());
        boolean isAdmin = developer.getRole() == Role.ADMIN;

        if (!isOwner && !isAdmin) {
            log.warn("Unauthorized update attempt on app ID: {} by '{}'", id, developerEmail);
            throw new UnauthorizedAccessException("update", "App");
        }

        app.setName(appDTO.getName());
        app.setDescription(appDTO.getDescription());
        app.setCategory(appDTO.getCategory());
        app.setVersion(appDTO.getVersion());
        if (appDTO.getReleaseNotes() != null) app.setReleaseNotes(appDTO.getReleaseNotes());
        if (appDTO.getIconEmoji() != null) app.setIconEmoji(appDTO.getIconEmoji());
        if (appDTO.getImageUrl() != null) app.setImageUrl(appDTO.getImageUrl());

        App updated = appRepository.save(app);
        log.info("App '{}' (ID: {}) updated successfully", updated.getName(), updated.getId());
        return mapToDTO(updated);
    }

    @Override
    @Transactional
    public void deleteApp(Long id, String requestorEmail) {
        log.info("Deletion requested for app ID: {} by '{}'", id, requestorEmail);
        App app = appRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("App", "id", id));

        User requestor = findUserByEmail(requestorEmail);
        boolean isOwner = app.getDeveloper() != null
                && app.getDeveloper().getId().equals(requestor.getId());
        boolean isAdmin = requestor.getRole() == Role.ADMIN;

        if (!isOwner && !isAdmin) {
            log.warn("Unauthorized delete attempt on app ID: {} by '{}'", id, requestorEmail);
            throw new UnauthorizedAccessException("delete", "App");
        }

        appRepository.delete(app);
        log.info("App '{}' (ID: {}) deleted by '{}'", app.getName(), id, requestorEmail);
    }

    @Override
    @Transactional
    public AppDTO toggleAppStatus(Long id) {
        log.info("Admin toggling active status for app ID: {}", id);
        App app = appRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("App", "id", id));
        app.setIsActive(!Boolean.TRUE.equals(app.getIsActive()));
        App updated = appRepository.save(app);
        log.info("App '{}' (ID: {}) status set to: {}", updated.getName(), id, updated.getIsActive());
        return mapToDTO(updated);
    }

    // ── DTO Mapping ──────────────────────────────────────────────────────────

    public AppDTO mapToDTO(App app) {
        return AppDTO.builder()
                .id(app.getId())
                .name(app.getName())
                .description(app.getDescription())
                .category(app.getCategory())
                .version(app.getVersion())
                .releaseNotes(app.getReleaseNotes())
                .downloadCount(app.getDownloadCount())
                .iconEmoji(app.getIconEmoji())
                .imageUrl(app.getImageUrl())
                .isActive(app.getIsActive())
                .createdAt(app.getCreatedAt())
                .developerId(app.getDeveloper() != null ? app.getDeveloper().getId() : null)
                .developerName(app.getDeveloper() != null ? app.getDeveloper().getName() : "AppVerse")
                .build();
    }

    // ── Private Helpers ──────────────────────────────────────────────────────

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
