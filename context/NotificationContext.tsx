'use client';

import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useSession } from 'next-auth/react';
import { NotificationDTO } from '@/types';
import { getEnv } from '@/lib/env';
import { useNotificationStore } from '@/stores/notificationStore';

interface NotificationContextType {
  isConnected: boolean;
}

const NotificationContext = createContext<NotificationContextType>({
  isConnected: false,
});

export const useNotificationContext = () => useContext(NotificationContext);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data: session } = useSession();
  const clientRef = useRef<Client | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);
  
  const { 
    addNotification, 
    setConnected,
    loadNotifications,
    loadUnreadCount 
  } = useNotificationStore();

  // Load initial data
  useEffect(() => {
    if (session?.user?.id) {
      loadNotifications();
      loadUnreadCount();
    }
  }, [session?.user?.id, loadNotifications, loadUnreadCount]);

  useEffect(() => {
    if (!session?.accessToken || !session?.user?.id) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(getEnv().wsUrl || "https://clinical-service-3sfp.onrender.com/ws"),
      connectHeaders: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      debug: (str) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('STOMP: ' + str);
        }
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      console.log('WebSocket connected for notifications');
      setIsConnected(true);
      setConnected(true);

      client.subscribe(`/topic/notifications/${session.user?.id}`, (message) => {
        try {
          const notification: NotificationDTO = JSON.parse(message.body);
          
          // Add notification to store (this will also show toast)
          addNotification(notification);
        } catch (error) {
          console.error('Error parsing notification:', error);
        }
      });
    };

    client.onDisconnect = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      setConnected(false);
    };

    client.onStompError = (frame) => {
      console.error('STOMP error:', frame.headers['message'] || 'Unknown error');
      setIsConnected(false);
      setConnected(false);
    };
    
    client.onWebSocketError = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
      setConnected(false);
    };

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
      setIsConnected(false);
      setConnected(false);
    };
  }, [session?.accessToken, session?.user?.id, addNotification, setConnected]);

  const value = React.useMemo(() => ({ isConnected }), [isConnected]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};