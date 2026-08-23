import api from './axios';

// Tenant CRUD
export const getTenants = (params) => api.get('/tenants/', { params });
export const getTenant = (id) => api.get(`/tenants/${id}/`);
export const createTenant = (data) => api.post('/tenants/add/', data);
export const updateTenant = (id, data) => api.put(`/tenants/${id}/edit/`, data);
export const deleteTenant = (id) => api.delete(`/tenants/${id}/delete/`);

// Documents
export const uploadDocument = (tenantId, data) =>
  api.post(`/tenants/${tenantId}/documents/add/`, data);
export const deleteDocument = (docId) =>
  api.delete(`/tenants/documents/${docId}/delete/`);

// Applications
export const getApplications = (params) => api.get('/tenants/applications/', { params });
export const getApplication = (id) => api.get(`/tenants/applications/${id}/`);
export const updateApplication = (id, data) => api.put(`/tenants/applications/${id}/update/`, data);
export const getAvailableUnits = () => api.get('/tenants/units/available/');
export const applyToUnit = (data) => api.post('/tenants/apply/', data);

// Tenant-specific (my data)
export const getMyTenancies = () => api.get('/tenants/my/tenancies/');
export const getMyApplications = () => api.get('/tenants/my/applications/');

// Offline management
export const sendInvitation = (tenantId) =>
  api.post(`/tenants/${tenantId}/invite/`);
export const linkTenantToUser = (tenantId, data) =>
  api.post(`/tenants/${tenantId}/link-user/`, data);
export const unlinkTenant = (tenantId) =>
  api.post(`/tenants/${tenantId}/unlink-user/`);
export const recordOfflinePayment = (tenantId, data) =>
  api.post(`/tenants/${tenantId}/record-payment/`, data);