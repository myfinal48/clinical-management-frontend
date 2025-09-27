'use client';

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Archive, Clock } from 'lucide-react';
import { NotificationDTO } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useNotificationStore } from '@/stores/notificationStore';

interface NotificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ open, onOpenChange }) => {
  const [typeFilter, setTypeFilter] = React.useState<string>('all');

  const notifications = useNotificationStore((s) => s.notifications);
  const isLoading = useNotificationStore((s) => s.isLoading);
  const archiveNotification = useNotificationStore((s) => s.archiveNotification);
  const archiveAllNotifications = useNotificationStore((s) => s.archiveAllNotifications);

  const notificationTypes = [
    'NEW_APPOINTMENT',
    'NEW_PRESCRIPTION',
    'NEW_CHAT_MESSAGE'
  ];

  const unreadList = React.useMemo(
    () => notifications.filter(n => !n.read && n.status !== 'ARCHIVED'),
    [notifications]
  );
  const archivedList = React.useMemo(
    () => notifications.filter(n => n.status === 'ARCHIVED'),
    [notifications]
  );

  const filteredUnread = typeFilter === 'all' ? unreadList : unreadList.filter(n => n.type === typeFilter);
  const filteredArchived = typeFilter === 'all' ? archivedList : archivedList.filter(n => n.type === typeFilter);

  const [archivingAll, setArchivingAll] = React.useState(false);

  const handleArchive = async (notificationId: number) => {
    await archiveNotification(notificationId);
  };

  const handleArchiveAll = async () => {
    try {
      setArchivingAll(true);
      await archiveAllNotifications();
    } finally {
      setArchivingAll(false);
    }
  };

  const NotificationItem: React.FC<{ notification: NotificationDTO; showActions?: boolean }> = ({ notification, showActions = true }) => (
    <Card className="hover:bg-muted/50 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium">{notification.subject}</h4>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(notification.createdAt), { 
              addSuffix: true, 
              locale: fr 
            })}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground mb-3">{notification.content}</p>
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">
            {notification.type}
          </Badge>
          {showActions && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleArchive(notification.id)}
              disabled={archivingAll}
            >
              <Archive className="h-3 w-3" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="unread" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="unread" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Non lues
              {filteredUnread.length > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {filteredUnread.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="archived" className="flex items-center gap-2">
              <Archive className="h-4 w-4" />
              Archivées
              {filteredArchived.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {filteredArchived.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <div className="mt-4 mb-4 flex items-center gap-3 justify-between">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrer par type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                {notificationTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleArchiveAll}
                disabled={archivingAll || filteredUnread.length === 0}
              >
                <Archive className="h-3 w-3 mr-2" />
                Archiver tout
              </Button>
            </div>
          </div>

          <TabsContent value="unread" className="mt-4">
            <ScrollArea className="h-[400px]">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : filteredUnread.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  {typeFilter === 'all' ? 'Aucune notification non lue' : 'Aucune notification de ce type'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredUnread.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} />
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="archived" className="mt-4">
            <ScrollArea className="h-[400px]">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : filteredArchived.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  {typeFilter === 'all' ? 'Aucune notification archivée' : 'Aucune notification archivée de ce type'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredArchived.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} showActions={false} />
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};