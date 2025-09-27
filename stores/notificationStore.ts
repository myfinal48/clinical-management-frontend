import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { NotificationDTO } from '@/types';
import { NotificationStatus } from '@/types/notification';
import { notificationService } from '@/services/notificationService';
import { toast } from 'sonner';

interface NotificationState {
  notifications: NotificationDTO[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
}

interface NotificationActions {
  // Initialization
  setConnected: (connected: boolean) => void;
  
  // Load notifications
  loadNotifications: () => Promise<void>;
  loadUnreadCount: () => Promise<void>;
  
  // Add/Update notifications in real-time
  addNotification: (notification: NotificationDTO) => void;
  updateNotification: (notification: NotificationDTO) => void;
  
  // Mark as read
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  
  // Archive
  archiveNotification: (notificationId: number) => Promise<void>;
  archiveAllNotifications: () => Promise<void>;
  
  // Error handling
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Clear state
  reset: () => void;
}

type NotificationStore = NotificationState & NotificationActions;

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  isConnected: false,
};

export const useNotificationStore = create<NotificationStore>()(
  devtools(
    immer((set) => ({
      ...initialState,
      
      setConnected: (connected) => set((state) => {
        state.isConnected = connected;
      }),
      
      loadNotifications: async () => {
        set((state) => {
          state.isLoading = true;
          state.error = null;
        });
        
        try {
          const notifications = await notificationService.getAllNotifications();
          set((state) => {
            state.notifications = notifications;
            state.isLoading = false;
          });
        } catch (error) {
          set((state) => {
            state.error = 'Failed to load notifications';
            state.isLoading = false;
          });
          console.error('Failed to load notifications:', error);
        }
      },
      
      loadUnreadCount: async () => {
        try {
          const count = await notificationService.getUnreadCount();
          set((state) => {
            state.unreadCount = count;
          });
        } catch (error) {
          console.error('Failed to load unread count:', error);
        }
      },
      
      addNotification: (notification) => {
        set((state) => {
          // Add to beginning of array (newest first)
          const exists = state.notifications.find(n => n.id === notification.id);
          if (!exists) {
            state.notifications.unshift(notification);
            if (!notification.read) {
              state.unreadCount += 1;
            }
          }
        });
        
        // Show toast
        toast.info(notification.subject, {
          description: notification.content,
          duration: 5000,
        });
      },
      
      updateNotification: (notification) => {
        set((state) => {
          const index = state.notifications.findIndex(n => n.id === notification.id);
          if (index !== -1) {
            const wasUnread = !state.notifications[index].read;
            state.notifications[index] = notification;
            
            // Update unread count if read status changed
            if (wasUnread && notification.read) {
              state.unreadCount = Math.max(0, state.unreadCount - 1);
            } else if (!wasUnread && !notification.read) {
              state.unreadCount += 1;
            }
          }
        });
      },
      
      markAsRead: async (notificationId) => {
        try {
          await notificationService.markAsRead(notificationId);
          set((state) => {
            const notification = state.notifications.find(n => n.id === notificationId);
            if (notification && !notification.read) {
              notification.read = true;
              state.unreadCount = Math.max(0, state.unreadCount - 1);
            }
          });
        } catch (error) {
          console.error('Failed to mark notification as read:', error);
          toast.error('Failed to mark notification as read');
        }
      },
      
      markAllAsRead: async () => {
        try {
          await notificationService.markAllAsRead();
          set((state) => {
            state.notifications.forEach(n => {
              n.read = true;
            });
            state.unreadCount = 0;
          });
        } catch (error) {
          console.error('Failed to mark all notifications as read:', error);
          toast.error('Failed to mark all notifications as read');
        }
      },
      
      archiveNotification: async (notificationId) => {
        try {
          await notificationService.archiveNotification(notificationId);
          set((state) => {
            const index = state.notifications.findIndex(n => n.id === notificationId);
            if (index !== -1) {
              const notification = state.notifications[index];
              if (!notification.read) {
                state.unreadCount = Math.max(0, state.unreadCount - 1);
              }
              // Keep it in the list but mark as archived and read
              notification.read = true;
              notification.status = NotificationStatus.ARCHIVED;
              // Optionally set readAt timestamp if desired
              // (notification as any).readAt = new Date().toISOString();
            }
          });
          toast.success('Notification archived');
        } catch (error) {
          console.error('Failed to archive notification:', error);
          toast.error('Failed to archive notification');
        }
      },
      
      archiveAllNotifications: async () => {
        try {
          await notificationService.archiveAllNotifications();
          set((state) => {
            state.notifications.forEach(n => {
              n.read = true;
              n.status = NotificationStatus.ARCHIVED;
            });
            state.unreadCount = 0;
          });
          toast.success('All notifications archived');
        } catch (error) {
          console.error('Failed to archive all notifications:', error);
          toast.error('Failed to archive all notifications');
        }
      },
      
      setError: (error) => set((state) => {
        state.error = error;
      }),
      
      clearError: () => set((state) => {
        state.error = null;
      }),
      
      reset: () => set(() => initialState),
    })),
    {
      name: 'notification-store',
    }
  )
);
