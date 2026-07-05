import api from './client';

export const getUsers = () =>
  api.get('/users').then((r) => r.data);

export const getUser = (id: string) =>
  api.get(`/users/${id}`).then((r) => r.data);

export const createUser = (data: { email: string; password: string; name: string; roleId: string }) =>
  api.post('/users', data).then((r) => r.data);

export const updateUser = (id: string, data: { email?: string; name?: string; roleId?: string; isActive?: boolean; password?: string }) =>
  api.patch(`/users/${id}`, data).then((r) => r.data);

export const deleteUser = (id: string) =>
  api.delete(`/users/${id}`).then((r) => r.data);