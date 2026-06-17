import api from './api';

/**
 * Service class for app-related API operations.
 * All methods return Axios promise responses.
 */
const appService = {
  // ── Public ─────────────────────────────────────────────────────────────────
  getAllApps: () => api.get('/apps/public/all'),
  getAppById: (id) => api.get(`/apps/public/${id}`),
  searchApps: (query) => api.get('/apps/public/search', { params: { query } }),
  getAppsByCategory: (category) => api.get(`/apps/public/category/${category}`),
  getTrendingApps: () => api.get('/apps/public/trending'),

  // ── Developer ──────────────────────────────────────────────────────────────
  getMyApps: () => api.get('/apps/developer/my-apps'),
  createApp: (appData) => api.post('/apps/developer/upload', appData),
  updateApp: (id, appData) => api.put(`/apps/developer/${id}`, appData),
  deleteApp: (id) => api.delete(`/apps/developer/${id}`),

  // ── Downloads ──────────────────────────────────────────────────────────────
  recordDownload: (appId) => api.post(`/downloads/app/${appId}`),
  getDownloadCount: (appId) => api.get(`/downloads/app/${appId}/count`),
  getMyDownloads: () => api.get('/downloads/my-downloads'),

  // ── Recommendations ────────────────────────────────────────────────────────
  getRecommendations: (preferences) =>
    api.get('/recommendations/user', { params: { preferences } }),
};

export default appService;
