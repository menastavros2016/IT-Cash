import api from './client';

export const getReconciliations = () =>
  api.get('/reconciliation').then((r) => r.data);

export const createReconciliation = (data: { accountId: string; actualBalance: number }) =>
  api.post('/reconciliation', data).then((r) => r.data);
