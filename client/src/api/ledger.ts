import api from './client';

export const getAccounts = () =>
  api.get('/ledger/accounts').then((r) => r.data);

export const getBalance = (accountId: string) =>
  api.get(`/ledger/accounts/${accountId}/balance`).then((r) => r.data);

export const getTransactions = () =>
  api.get('/ledger/transactions').then((r) => r.data);

export const createTransaction = (data: {
  reference: string;
  description: string;
  entries: { accountId: string; entryType: 'DEBIT' | 'CREDIT'; amount: number; description: string }[];
}) => api.post('/ledger/transactions', data).then((r) => r.data);

export const simpleTransfer = (data: {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description?: string;
  reference?: string;
}) => api.post('/ledger/transfer', data).then((r) => r.data);

export const sendToCustomer = (data: {
  walletAccountId: string;
  amount: number;
  customerPhone: string;
  customerName?: string;
  description?: string;
  commission?: number;
  drawerSource?: string;
}) => api.post('/ledger/customer/send', data).then((r) => r.data);

export const receiveFromCustomer = (data: {
  walletAccountId: string;
  amount: number;
  customerPhone: string;
  customerName?: string;
  description?: string;
  commission?: number;
  drawerSource?: string;
}) => api.post('/ledger/customer/receive', data).then((r) => r.data);

export const sendToCustomerMulti = (data: {
  entries: { walletAccountId: string; amount: number }[];
  customerPhone: string;
  customerName?: string;
  description?: string;
  commission?: number;
  drawerSource?: string;
}) => api.post('/ledger/customer/send-multi', data).then((r) => r.data);

export const getBalancesReport = () =>
  api.get('/ledger/report/balances').then((r) => r.data);

export const getStatement = (accountId: string, from?: string, to?: string) =>
  api.get('/ledger/report/statement', { params: { accountId, from, to } }).then((r) => r.data);

export const deleteTransaction = (id: string) =>
  api.delete(`/ledger/transactions/${id}`).then((r) => r.data);

export const reverseTransaction = (id: string, description?: string) =>
  api.post(`/ledger/transactions/${id}/reverse`, { description }).then((r) => r.data);

export const getCommissionReport = (params?: { from?: string; to?: string; accountId?: string; customerId?: string }) =>
  api.get('/ledger/report/commissions', { params }).then((r) => r.data);

export const clearData = () =>
  api.post('/ledger/clear-data').then((r) => r.data);
