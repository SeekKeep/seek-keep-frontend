import api from './axios';

// Property CRUD
export const getProperties = (params) => api.get('/properties/', { params });
export const getProperty = (id) => api.get(`/properties/${id}/`);
export const createProperty = (data) => api.post('/properties/add/', data);
export const updateProperty = (id, data) => api.put(`/properties/${id}/edit/`, data);
export const deleteProperty = (id) => api.delete(`/properties/${id}/delete/`);
export const getAllUnits = () => api.get('/properties/units/all/');


// Units
export const getUnits = (propertyId) => api.get(`/properties/${propertyId}/units/`);
export const createUnit = (propertyId, data) => api.post(`/properties/${propertyId}/units/add/`, data);
export const updateUnit = (propertyId, unitId, data) => api.put(`/properties/${propertyId}/units/${unitId}/edit/`, data);
export const deleteUnit = (propertyId, unitId) => api.delete(`/properties/${propertyId}/units/${unitId}/delete/`);

// Rooms
export const getRooms = (params) => api.get('/properties/rooms/', { params });
export const createRoom = (data) => api.post('/properties/rooms/add/', data);
export const updateRoom = (id, data) => api.put(`/properties/rooms/${id}/edit/`, data);
export const deleteRoom = (id) => api.delete(`/properties/rooms/${id}/delete/`);

// Bookings
export const getBookings = (params) => api.get('/properties/bookings/', { params });
export const updateBookingStatus = (id, data) => api.post(`/properties/bookings/${id}/status/`, data);

// Availability
export const getAvailability = (roomId, params) => api.get(`/properties/rooms/${roomId}/availability/`, { params });
export const updateAvailability = (roomId, data) => api.post(`/properties/rooms/${roomId}/availability/bulk/`, data);
export const getAvailabilityList = (roomId) => api.get(`/properties/rooms/${roomId}/availability/list/`);
export const deleteAvailability = (roomId, date) => api.delete(`/properties/rooms/${roomId}/availability/${date}/delete/`);