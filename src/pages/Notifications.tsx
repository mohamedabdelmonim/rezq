import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Notification } from '../types';
import { Bell, MessageSquare, Star, Info, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { arSA, enUS } from 'date-fns/locale';

const Notifications: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const isRTL = i18n.language === 'ar';
  const dateLocale = isRTL ? arSA : enUS;

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification)));
      setLoading(false);
    }, (err) => {
      console.error(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'message': return <MessageSquare className="h-5 w-5 text-blue-500" />;
      case 'favorite': return <Star className="h-5 w-5 text-accent" />;
      case 'listing': return <Info className="h-5 w-5 text-primary" />;
      default: return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  };

  if (loading) return <div className="flex justify-center py-20">{t('loading')}</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('notifications')}</h1>
      
      {notifications.length > 0 ? (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div 
              key={notif.id} 
              className={`flex items-start gap-4 p-4 rounded-2xl border-b border-muted/20 ${notif.read ? 'bg-background' : 'bg-primary/5'}`}
            >
              <div className="mt-1">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={`font-bold text-sm ${notif.read ? 'text-foreground' : 'text-primary'}`}>{notif.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{notif.body}</p>
                <p className="text-[10px] text-muted-foreground mt-2">
                  {formatDistanceToNow(notif.createdAt, { addSuffix: true, locale: dateLocale })}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 space-y-4">
           <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto">
              <Bell className="h-10 w-10 text-muted-foreground" />
           </div>
           <p className="text-muted-foreground">{isRTL ? 'لا توجد تنبيهات جديدة' : 'No new notifications'}</p>
        </div>
      )}
    </div>
  );
};

export default Notifications;
