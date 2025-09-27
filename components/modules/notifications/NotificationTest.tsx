'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSession } from 'next-auth/react';
import { apiClient } from '@/lib/axios';
import { toast } from 'sonner';
import { NotificationType, NotificationChannel } from '@/types';

export const NotificationTest: React.FC = () => {
  const { data: session } = useSession();

  const sendTestNotification = async () => {
    if (!session?.user?.id) return;

    try {
      await apiClient.post('/notifications', {
        senderId: session.user.id,
        userIds: [session.user.id],
        type: NotificationType.NEW_CHAT_MESSAGE,
        channel: NotificationChannel.WEB,
        subject: 'Test de notification',
        content: 'Ceci est une notification de test pour vérifier le système WebSocket.'
      });
      
      toast.success('Notification de test envoyée !');
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la notification:', error);
      toast.error('Erreur lors de l\'envoi de la notification');
    }
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Test des notifications</CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={sendTestNotification} className="w-full">
          Envoyer une notification de test
        </Button>
      </CardContent>
    </Card>
  );
};