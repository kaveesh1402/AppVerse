import api from './api';

/**
 * Service class for review-related API operations.
 */
const reviewService = {
  getReviewsByApp: (appId) => api.get(`/reviews/app/${appId}`),
  submitReview: (reviewData) => api.post('/reviews/add', reviewData),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
};

export default reviewService;
