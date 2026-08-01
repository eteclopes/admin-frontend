import { api } from './api';

export const adminApi = {
  overview: () => api.get('/admin/overview'),
  users: (params) => api.get('/admin/users', { params }),
  user: (id) => api.get(`/admin/users/${id}`),
  setPlan: (id, plan) => api.patch(`/admin/users/${id}/plan`, { plan }),
  setRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  revokeSessions: (id) => api.post(`/admin/users/${id}/revoke-sessions`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  billing: (params) => api.get('/admin/billing', { params }),
  audit: (params) => api.get('/admin/audit', { params }),
  system: () => api.get('/admin/system'),
};
