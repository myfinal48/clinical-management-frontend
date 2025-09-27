import { apiClient } from '@/lib/axios';
import { NotificationDTO } from '@/types';

const BASE_URL = '/notifications'
export const notificationService = {
  getAllNotifications: async (): Promise<NotificationDTO[]> => {
    const response = await apiClient.get(`${BASE_URL}/my-notifications`);
    return response.data;
  },

  getUserNotifications: async (userId: number, unreadOnly?: boolean): Promise<NotificationDTO[]> => {
    const params = unreadOnly ? { unreadOnly: true } : {};
    const response = await apiClient.get(`${BASE_URL}/users/${userId}`, { params });
    return response.data;
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get(`${BASE_URL}/unread-count`);
    return response.data;
  },

  markAsRead: async (notificationId: number): Promise<void> => {
    await apiClient.patch(`${BASE_URL}/${notificationId}/mark-read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await apiClient.patch(`${BASE_URL}/mark-all-read`);
  },

  archiveNotification: async (notificationId: number): Promise<void> => {
    await apiClient.patch(`${BASE_URL}/${notificationId}/archive`);
  },

  archiveAllNotifications: async (): Promise<void> => {
    await apiClient.patch(`${BASE_URL}/archive-all`);
  },

  deleteNotificationForUser: async (notificationId: number, userId: number): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/${notificationId}/users/${userId}`);
  },

  getNotificationsByStatus: async (userId: number, status: string): Promise<NotificationDTO[]> => {
    const response = await apiClient.get(`${BASE_URL}/status`, {
      params: { userId, status }
    });
    return response.data;
  }
};