import api from './axios';

export const getProperties = (params) => api.get('/properties/public/list/', { params });
export const getPropertyDetail = (id) => api.get(`/properties/public/${id}/`);
export const getPropertyReviews = (id, params) => api.get(`/properties/public/${id}/reviews/`, { params });
export const addReview = (id, data) => api.post(`/properties/public/${id}/reviews/add/`, data);