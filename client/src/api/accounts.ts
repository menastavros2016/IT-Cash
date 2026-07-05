import api from './client';

export const getAccounts = () =>
  api.get('/ledger/accounts').then((r) => r.data);

export const updateAccount = (id: string, data: { name?: string; isActive?: boolean; color?: string; walletId?: string; imageUrl?: string }) =>
  api.patch(`/ledger/accounts/${id}`, data).then((r) => r.data);

export const getAccountSettings = (id: string) =>
  api.get(`/ledger/accounts/${id}/settings`).then((r) => r.data);

export const setCommission = (id: string, type: string, tiers: any[]) =>
  api.post(`/ledger/accounts/${id}/commission`, { type, tiers }).then((r) => r.data);

export const setLimits = (id: string, limits: Record<string, any>) =>
  api.post(`/ledger/accounts/${id}/limits`, limits).then((r) => r.data);

export const setNetworkFee = (id: string, fee: { type: string; value: number }) =>
  api.post(`/ledger/accounts/${id}/network-fee`, fee).then((r) => r.data);

export const getTodayMovements = (id: string) =>
  api.get(`/ledger/accounts/${id}/today`).then((r) => r.data);

export const getAccount = (id: string) =>
  api.get(`/ledger/accounts/${id}`).then((r) => r.data);

export const getAccountBalance = (id: string) =>
  api.get(`/ledger/accounts/${id}/balance`).then((r) => r.data);

export const createAccount = (data: { name: string; code: string; type: string; walletId?: string; imageUrl?: string; color?: string }) =>
  api.post('/ledger/accounts', data).then((r) => r.data);

export const deactivateAccount = (id: string) =>
  api.delete(`/ledger/accounts/${id}`).then((r) => r.data);
