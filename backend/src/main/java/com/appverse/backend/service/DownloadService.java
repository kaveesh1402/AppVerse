package com.appverse.backend.service;

import com.appverse.backend.dto.DownloadDTO;

import java.util.List;

/**
 * Service interface for app download operations.
 */
public interface DownloadService {

    /**
     * Record a download event for an app by the authenticated user.
     * Also increments the app's download counter.
     */
    DownloadDTO recordDownload(Long appId, String userEmail);

    /** Get all downloads for a specific app */
    List<DownloadDTO> getDownloadsByAppId(Long appId);

    /** Get all downloads by the authenticated user */
    List<DownloadDTO> getMyDownloads(String userEmail);

    /** Count total downloads for an app */
    long countDownloadsByAppId(Long appId);
}
