import api from './api';

/**
 * Service class for authentication API operations.
 */
const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password, role) =>
    api.post('/auth/register', { name, email, password, role }),
};

export default authService;
