import api from './client';

export const getTenants = () =>
  api.get('/tenants').then((r) => r.data);

export const createTenant = (data: { name: string; code: string; email: string; password: string; ownerName: string }) =>
  api.post('/tenants', data).then((r) => r.data);

export const trialRegister = (data: { name: string; code: string; email: string; password: string; ownerName: string }) =>
  api.post('/tenants/trial', data).then((r) => r.data);

export const setSubscription = (id: string, data: { plan: string; startDate: string; endDate: string }) =>
  api.patch(`/tenants/${id}/subscription`, data).then((r) => r.data);

export const toggleTenantStatus = (id: string) =>
  api.patch(`/tenants/${id}/toggle-status`).then((r) => r.data);