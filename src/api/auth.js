import api from './axios';

export const register = (userData) => api.post('/accounts/register/', userData);
export const login = (credentials) => api.post('/accounts/jwt/login/', credentials);
export const logout = (refreshToken) => api.post('/accounts/jwt/logout/', { refresh: refreshToken });
export const refreshToken = (refresh) => api.post('/accounts/jwt/refresh/', { refresh });
export const getProfile = () => api.get('/accounts/jwt/profile/');
export const checkEmail = (email) => api.get('/accounts/check-email/', { params: { email } });
export const updateProfile = (data) => api.put('/accounts/jwt/profile/edit/', data);