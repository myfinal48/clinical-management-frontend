export enum NotificationType {
  NEW_APPOINTMENT = 'NEW_APPOINTMENT',
  NEW_PRESCRIPTION = 'NEW_PRESCRIPTION',
  NEW_CHAT_MESSAGE = 'NEW_CHAT_MESSAGE'
}

export enum NotificationStatus {
  UNREAD = 'UNREAD',
  READ = 'read',
  ARCHIVED = 'ARCHIVED'
}

export enum NotificationChannel {
  WEB = 'WEB',
  EMAIL = 'EMAIL',
  SMS = 'SMS'
}

export interface NotificationDTO {
  id: number;
  subject: string;
  content: string;
  type: NotificationType;
  status: NotificationStatus;
  channel: NotificationChannel;
  senderId: number;
  createdAt: string;
  read: boolean;
  readAt?: string;
  recipients?: RecipientInfo[];
}

export interface RecipientInfo {
  userId: number;
  read: boolean;
  readAt?: string;
}