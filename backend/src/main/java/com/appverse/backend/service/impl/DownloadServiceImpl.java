package com.appverse.backend.service.impl;

import com.appverse.backend.dto.DownloadDTO;
import com.appverse.backend.entity.App;
import com.appverse.backend.entity.Download;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.ResourceNotFoundException;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.DownloadRepository;
import com.appverse.backend.repository.UserRepository;
import com.appverse.backend.service.DownloadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of DownloadService.
 * Records download events and keeps the app's download counter in sync.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DownloadServiceImpl implements DownloadService {

    private final DownloadRepository downloadRepository;
    private final AppRepository appRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public DownloadDTO recordDownload(Long appId, String userEmail) {
        log.info("Recording download for app ID: {} by user: '{}'", appId, userEmail);

        App app = appRepository.findById(appId)
                .orElseThrow(() -> new ResourceNotFoundException("App", "id", appId));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        Download download = Download.builder()
                .app(app)
                .user(user)
                .build();
        Download saved = downloadRepository.save(download);

        // Increment the app's download counter atomically
        app.setDownloadCount((app.getDownloadCount() == null ? 0L : app.getDownloadCount()) + 1);
        appRepository.save(app);

        log.info("Download recorded (ID: {}) — App: '{}', User: '{}'",
                saved.getId(), app.getName(), userEmail);
        return mapToDTO(saved);
    }

    @Override
    public List<DownloadDTO> getDownloadsByAppId(Long appId) {
        log.debug("Fetching downloads for app ID: {}", appId);
        return downloadRepository.findByAppId(appId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<DownloadDTO> getMyDownloads(String userEmail) {
        log.debug("Fetching downloads for user: '{}'", userEmail);
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        return downloadRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public long countDownloadsByAppId(Long appId) {
        return downloadRepository.countByAppId(appId);
    }

    // ── DTO Mapping ──────────────────────────────────────────────────────────

    private DownloadDTO mapToDTO(Download download) {
        return DownloadDTO.builder()
                .id(download.getId())
                .downloadedAt(download.getDownloadedAt())
                .appId(download.getApp() != null ? download.getApp().getId() : null)
                .appName(download.getApp() != null ? download.getApp().getName() : "")
                .appCategory(download.getApp() != null ? download.getApp().getCategory() : "")
                .appVersion(download.getApp() != null ? download.getApp().getVersion() : "")
                .userId(download.getUser() != null ? download.getUser().getId() : null)
                .userName(download.getUser() != null ? download.getUser().getName() : "")
                .build();
    }
}
