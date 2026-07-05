import api from './client';

export const openShift = (openingBalance: number) =>
  api.post('/shifts/open', { openingBalance }).then((r) => r.data);

export const closeShift = (closingBalance: number, notes?: string) =>
  api.post('/shifts/close', { closingBalance, notes }).then((r) => r.data);

export const getCurrentShift = () =>
  api.get('/shifts/current').then((r) => r.data);

export const getShifts = () =>
  api.get('/shifts').then((r) => r.data);
