'use client';

import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { useUnreadCount } from '@/hooks/useNotifications';
import { NotificationModal } from './NotificationModal';

export const NotificationButton: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const { data: unreadCount = 0 } = useUnreadCount(parseInt(userId!));

  return (
    <>
      <Button 
        variant="ghost" 
        size="icon" 
        className="relative"
        onClick={() => setModalOpen(true)}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-[20px]"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
        <span className="sr-only">
          Notifications {unreadCount > 0 && `(${unreadCount} non lues)`}
        </span>
      </Button>

      <NotificationModal 
        open={modalOpen} 
        onOpenChange={setModalOpen} 
      />
    </>
  );
};