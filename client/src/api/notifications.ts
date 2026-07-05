import api from './client';

export const getNotifications = (params?: any) =>
  api.get('/notifications', { params }).then((r) => r.data);

export const getUnreadCount = () =>
  api.get('/notifications/unread-count').then((r) => r.data);

export const markRead = (id: string) =>
  api.patch(`/notifications/${id}/read`);

export const markAllRead = () =>
  api.patch('/notifications/read-all');
