import { useQuery, useMutation } from '@tanstack/react-query';
import { notificationService } from '@/services/notificationService';
import { NotificationsCacheKeys } from '@/lib/const';
import { queryClient } from '@/providers';

export const useNotifications = (userId: number, unreadOnly?: boolean) => {
  return useQuery({
    queryKey: [NotificationsCacheKeys.Notifications, userId, unreadOnly],
    queryFn: () => notificationService.getUserNotifications(userId, unreadOnly),
    enabled: !!userId,
    staleTime: 0,
  });
};

export const useUnreadCount = (userId: number) => {
  return useQuery({
    queryKey: [NotificationsCacheKeys.Notifications, NotificationsCacheKeys.UnreadCount, userId],
    queryFn: () => notificationService.getUnreadCount(userId),
    enabled: !!userId,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

export const useMarkAsRead = () => {
  
  return useMutation({
    mutationFn: ({ notificationIds, userId }: { notificationIds: number[], userId: number }) =>
      notificationService.markAsRead(notificationIds, userId),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: [NotificationsCacheKeys.Notifications, NotificationsCacheKeys.Status, userId] });
      queryClient.invalidateQueries({ queryKey: [NotificationsCacheKeys.Notifications, NotificationsCacheKeys.UnreadCount, userId] });
    },
  });
};

export const useArchiveNotification = () => {
  
  return useMutation({
    mutationFn: ({ notificationId, userId }: { notificationId: number, userId: number }) =>
      notificationService.archiveNotification(notificationId, userId),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: [NotificationsCacheKeys.Notifications, NotificationsCacheKeys.Status, userId] });
      queryClient.invalidateQueries({ queryKey: [NotificationsCacheKeys.Notifications, NotificationsCacheKeys.UnreadCount, userId] });
    },
  });
};

export const useNotificationsByStatus = (userId: number, status: string) => {
  return useQuery({
    queryKey: [NotificationsCacheKeys.Notifications, NotificationsCacheKeys.Status, userId, status],
    queryFn: () => notificationService.getNotificationsByStatus(userId, status),
    enabled: !!userId && !!status,
  });
};