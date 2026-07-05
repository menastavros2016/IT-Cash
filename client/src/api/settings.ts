import api from './client';

export const getSettings = () =>
  api.get('/settings').then((r) => r.data);

export const saveSettings = (data: Record<string, any>) =>
  api.post('/settings', data).then((r) => r.data);
