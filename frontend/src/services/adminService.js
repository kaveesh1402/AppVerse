import api from './api';

/**
 * Service class for admin-related API operations.
 */
const adminService = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getAllUsers: () => api.get('/admin/users'),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle-status`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAllApps: () => api.get('/admin/apps'),
  toggleAppStatus: (id) => api.patch(`/admin/apps/${id}/toggle-status`),
  deleteApp: (id) => api.delete(`/admin/apps/${id}`),
};

export default adminService;
