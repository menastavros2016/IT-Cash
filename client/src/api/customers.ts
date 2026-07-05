import api from './client';

export const searchCustomers = (q?: string) =>
  api.get('/customers', { params: { q } }).then((r) => r.data);

export const getCustomer = (id: string) =>
  api.get(`/customers/${id}`).then((r) => r.data);

export const createCustomer = (data: { name: string; phone?: string }) =>
  api.post('/customers', data).then((r) => r.data);

export const updateCustomer = (id: string, data: any) =>
  api.patch(`/customers/${id}`, data).then((r) => r.data);

export const addCustomerPhone = (id: string, phone: string) =>
  api.post(`/customers/${id}/phones`, { phone }).then((r) => r.data);

export const removeCustomerPhone = (phoneId: string) =>
  api.delete(`/customers/phones/${phoneId}`).then((r) => r.data);

export const getCustomerStatement = (id: string) =>
  api.get(`/customers/${id}/statement`).then((r) => r.data);

export const creditSend = (walletAccountId: string, customerId: string, data: { amount: number; description?: string; commission?: number }) =>
  api.post('/ledger/credit/send', { walletAccountId, customerId, ...data }).then((r) => r.data);

export const creditPayment = (walletAccountId: string, customerId: string, data: { amount: number; description?: string; commission?: number }) =>
  api.post('/ledger/credit/payment', { walletAccountId, customerId, ...data }).then((r) => r.data);
