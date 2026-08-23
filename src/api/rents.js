import api from './axios';

// Leases
export const getLeases = (params) => api.get('/rents/leases/', { params });
export const getLease = (id) => api.get(`/rents/leases/${id}/`);
export const createLease = (data) => api.post('/rents/leases/add/', data);
export const updateLease = (id, data) => api.put(`/rents/leases/${id}/edit/`, data);
export const terminateLease = (id) => api.post(`/rents/leases/${id}/terminate/`);


// For tenant view (my leases)
export const getMyLeases = () => api.get('/rents/leases/my/'); // we'll create this endpoint if needed, or reuse getLeases with filter

// Settings
export const getLeaseSettings = () => api.get('/rents/settings/');
export const updateLeaseSettings = (data) => api.put('/rents/settings/', data);