import api from './client';

export const getSmsLogs = () =>
  api.get('/sms/logs').then((r) => r.data);
