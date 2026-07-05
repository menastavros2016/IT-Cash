import api from './client';

export const getRoles = () =>
  api.get('/roles').then((r) => r.data);

export const getRole = (id: string) =>
  api.get(`/roles/${id}`).then((r) => r.data);

export const createRole = (data: { name: string; permissions: string[] }) =>
  api.post('/roles', data).then((r) => r.data);

export const updateRole = (id: string, data: { name?: string; permissions?: string[]; isActive?: boolean }) =>
  api.patch(`/roles/${id}`, data).then((r) => r.data);