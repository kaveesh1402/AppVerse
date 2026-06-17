package com.appverse.backend.service;

import com.appverse.backend.dto.AppDTO;

import java.util.List;

/**
 * Service interface for App marketplace operations.
 * Defines the business contract for app management.
 */
public interface AppService {

    /** Retrieve all active apps */
    List<AppDTO> getAllApps();

    /** Get a specific app by ID */
    AppDTO getAppById(Long id);

    /** Get apps filtered by category */
    List<AppDTO> getAppsByCategory(String category);

    /** Search apps by name (case-insensitive) */
    List<AppDTO> searchApps(String query);

    /** Get top 10 trending apps by download count */
    List<AppDTO> getTrendingApps();

    /** Get all apps published by the authenticated developer */
    List<AppDTO> getMyApps(String developerEmail);

    /**
     * Create and publish a new app (DEVELOPER role required).
     * @param appDTO   the app data
     * @param developerEmail  the authenticated developer's email
     */
    AppDTO createApp(AppDTO appDTO, String developerEmail);

    /**
     * Update an existing app (only the owning developer may do this).
     * @param id             the app ID
     * @param appDTO         updated data
     * @param developerEmail authenticated developer's email
     */
    AppDTO updateApp(Long id, AppDTO appDTO, String developerEmail);

    /**
     * Delete an app (owning developer or admin).
     * @param id             the app ID
     * @param requestorEmail authenticated user's email
     */
    void deleteApp(Long id, String requestorEmail);

    /** Admin: toggle app's active/inactive status */
    AppDTO toggleAppStatus(Long id);
}
