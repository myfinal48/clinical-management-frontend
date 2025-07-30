'use client';

import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { NotificationDTO } from '@/types';
import { getEnv } from '@/lib/env';
import { NotificationsCacheKeys } from '@/lib/const';
import { queryClient } from '@/providers';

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
      console.log('WebSocket connected');
      setIsConnected(true);

      client.subscribe(`/topic/notifications/${session.user?.id}`, (message) => {
        try {
          const notification: NotificationDTO = JSON.parse(message.body);
          
          toast.info(notification.subject, {
            description: notification.content,
            duration: 5000,
          });

          queryClient.invalidateQueries({ queryKey: [NotificationsCacheKeys.Notifications, session.user?.id] });
          queryClient.invalidateQueries({ queryKey: [NotificationsCacheKeys.Notifications, NotificationsCacheKeys.UnreadCount, session.user?.id] });
        } catch (error) {
          console.error('Error parsing notification:', error);
        }
      });
    };

    client.onDisconnect = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    client.onStompError = (frame) => {
      console.error('STOMP error:', frame.headers['message'] || 'Unknown error');
      setIsConnected(false);
    };
    
    client.onWebSocketError = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
      setIsConnected(false);
    };
  }, [session?.accessToken, session?.user?.id
  ]);

  return (
    <NotificationContext.Provider value={{ isConnected }}>
      {children}
    </NotificationContext.Provider>
  );
};