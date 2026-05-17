import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Chat as ChatType } from '../types';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { MessageSquare, Clock, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { arSA, enUS } from 'date-fns/locale';

const Chats: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chats, setChats] = useState<ChatType[]>([]);
  const [loading, setLoading] = useState(true);

  const isRTL = i18n.language === 'ar';
  const dateLocale = isRTL ? arSA : enUS;

  useEffect(() => {
    if (!user) {
      if (!loading) navigate('/auth');
      return;
    }

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      orderBy('lastTimestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChats(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatType)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chats');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, navigate]);

  if (loading) return <div className="flex justify-center items-center py-20">{t('loading')}</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold px-1">{t('chats')}</h1>
      
      {chats.length > 0 ? (
        <div className="space-y-2">
          {chats.map((chat) => (
            <Link key={chat.id} to={`/chat/${chat.id}`}>
              <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-2xl hover:bg-muted/50 transition-colors border-b last:border-0 border-muted/20">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {chat.listingTitle?.[0] || 'C'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-sm truncate">{chat.listingTitle}</h3>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                       {formatDistanceToNow(chat.lastTimestamp, { addSuffix: true, locale: dateLocale })}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {chat.lastMessage || (isRTL ? 'ابدأ المحادثة الآن' : 'Start conversation now')}
                  </p>
                </div>
                <ChevronRight className={`h-4 w-4 text-muted-foreground ${isRTL ? 'rotate-180' : ''}`} />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 flex flex-col items-center gap-4">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
            <MessageSquare className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">{isRTL ? 'لا توجد محادثات حتى الآن' : 'No chats yet'}</p>
        </div>
      )}
    </div>
  );
};

export default Chats;
