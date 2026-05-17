import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import { Card, CardHeader, CardFooter } from '../components/ui/card';
import { ARABIC_CITIES } from '../constants';

const Favorites: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const isRTL = i18n.language === 'ar';

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchFavorites = async () => {
      if (user.favorites.length === 0) {
        setFavorites([]);
        setLoading(false);
        return;
      }

      try {
        const fetched: Listing[] = [];
        // Firestore 'in' query supports up to 10 IDs
        const favoriteIds = user.favorites.slice(0, 10);
        const q = query(collection(db, 'listings'), where('id', 'in', favoriteIds));
        const snapshots = await getDocs(q);
        snapshots.forEach(doc => fetched.push({ id: doc.id, ...doc.data() } as Listing));
        setFavorites(fetched);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'listings/favorites');
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [user]);

  if (loading) return <div className="flex justify-center py-20">{t('loading')}</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('favorites')}</h1>
      
      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {favorites.map((listing) => (
            <Link key={listing.id} to={`/product/${listing.id}`}>
               <Card className="overflow-hidden border-none bg-muted/30 rounded-2xl">
                 <div className="aspect-square relative">
                   <img 
                    src={listing.images[0] || 'https://placehold.co/300x300?text=No+Image'} 
                    alt={listing.title} 
                    className="object-cover w-full h-full"
                   />
                   <div className="absolute top-2 right-2">
                     <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                   </div>
                 </div>
                 <CardHeader className="p-3">
                   <h3 className="font-bold text-sm truncate">{listing.title}</h3>
                   <div className="flex items-center text-[10px] text-muted-foreground">
                      <MapPin className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                      <span>{isRTL ? ARABIC_CITIES[listing.location] || listing.location : listing.location}</span>
                   </div>
                 </CardHeader>
                 <CardFooter className="px-3 pb-3 pt-0">
                    <span className="text-primary font-bold text-sm">
                      {listing.price.toLocaleString()} {listing.currency}
                    </span>
                 </CardFooter>
               </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 space-y-4">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto">
             <Heart className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">{isRTL ? 'لا توجد عناصر في قائمة المفضلة' : 'No items in favorites'}</p>
        </div>
      )}
    </div>
  );
};

export default Favorites;
