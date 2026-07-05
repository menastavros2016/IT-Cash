import api from './client';

export const getAlerts = () =>
  api.get('/fraud/alerts').then((r) => r.data);

export const resolveAlert = (id: string) =>
  api.patch(`/fraud/alerts/${id}/resolve`).then((r) => r.data);
