import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, MapPin, Filter, Star, Clock, Satellite, Smartphone, Car, Zap, Battery, Globe, Refrigerator, Briefcase, MoreHorizontal, HelpCircle } from 'lucide-react';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  where,
  getDocs
} from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { Listing, CategoryId } from '../types';
import { CATEGORIES, CITIES, ARABIC_CITIES } from '../constants';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { 
  Card, 
  CardContent, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ScrollArea, ScrollBar } from '../components/ui/scroll-area';
import * as Icons from 'lucide-react';
import { motion } from 'motion/react';

const Home: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>('All');

  const isRTL = i18n.language === 'ar';

  useEffect(() => {
    let q = query(collection(db, 'listings'), where('status', '==', 'active'), orderBy('createdAt', 'desc'), limit(50));
    
    if (selectedCategory) {
      q = query(collection(db, 'listings'), 
        where('status', '==', 'active'), 
        where('category', '==', selectedCategory),
        orderBy('createdAt', 'desc'), 
        limit(50)
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
      
      // Client side city filtering for simplicity or use more complex queries
      let filtered = docs;
      if (selectedCity !== 'All') {
        filtered = docs.filter(d => d.location === selectedCity);
      }

      setListings(filtered);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'listings');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [selectedCategory, selectedCity]);

  const filteredListings = listings.filter(l => 
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <div className={`absolute inset-y-0 ${isRTL ? 'right-3' : 'left-3'} flex items-center pointer-events-none`}>
          <Search className="h-5 w-5 text-muted-foreground" />
        </div>
        <Input
          type="text"
          placeholder={t('search')}
          className={`${isRTL ? 'pr-10' : 'pl-10'} h-12 rounded-2xl border-none bg-muted/50 focus-visible:ring-primary`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Categories horizontal scroll */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-lg font-bold">{t('categories')}</h2>
        </div>
        <ScrollArea className="w-full whitespace-nowrap pb-2">
          <div className="flex gap-4">
            {CATEGORIES.map((cat) => {
              const IconComp = (Icons as any)[cat.icon] || Icons.HelpCircle;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                  className="flex flex-col items-center gap-2 group outline-none"
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                    isSelected ? 'bg-primary text-white' : 'bg-muted/50 text-muted-foreground group-hover:bg-primary/10'
                  }`}>
                    <IconComp className="w-7 h-7" />
                  </div>
                  <span className={`text-[10px] sm:text-xs font-medium ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                    {isRTL ? cat.nameAr : cat.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
      </div>

      {/* City Filter & Sort */}
      <div className="flex gap-2">
        <ScrollArea className="w-full whitespace-nowrap pb-2">
          <div className="flex gap-2">
            <Button 
              variant={selectedCity === 'All' ? 'default' : 'outline'} 
              size="sm" 
              className="rounded-full h-8"
              onClick={() => setSelectedCity('All')}
            >
              {isRTL ? 'كل المدن' : 'All Cities'}
            </Button>
            {CITIES.map(city => (
              <Button 
                key={city}
                variant={selectedCity === city ? 'default' : 'outline'} 
                size="sm" 
                className="rounded-full h-8"
                onClick={() => setSelectedCity(city)}
              >
                {isRTL ? ARABIC_CITIES[city] : city}
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
      </div>

      {/* Featured / Trending Section (Horizontal) */}
      {!selectedCategory && searchQuery === '' && (
        <section>
          <div className="flex items-center gap-2 mb-3">
             <Star className="h-5 w-5 text-accent fill-accent" />
             <h2 className="text-lg font-bold">{t('featured')}</h2>
          </div>
          <ScrollArea className="w-full whitespace-nowrap pb-4">
            <div className="flex gap-4">
               {listings.filter(l => l.isFeatured).slice(0, 5).map((item) => (
                 <Link key={item.id} to={`/product/${item.id}`}>
                   <Card className="w-64 overflow-hidden border-none shadow-md">
                     <div className="relative aspect-[4/3]">
                        <img 
                          src={item.images[0] || 'https://placehold.co/400x300?text=No+Image'} 
                          alt={item.title}
                          className="object-cover w-full h-full"
                          loading="lazy"
                        />
                        <Badge className="absolute top-2 right-2 bg-accent hover:bg-accent border-none text-white">
                          VIP
                        </Badge>
                     </div>
                     <CardHeader className="p-3">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-sm font-bold truncate pr-1">{item.title}</CardTitle>
                          <span className="text-primary font-bold text-sm whitespace-nowrap">
                             {item.price.toLocaleString()} {item.currency}
                          </span>
                        </div>
                     </CardHeader>
                   </Card>
                 </Link>
               ))}
            </div>
            <ScrollBar orientation="horizontal" className="hidden" />
          </ScrollArea>
        </section>
      )}

      {/* Feed (Vertical Cards) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('newest')}</h2>
          <div className="flex items-center text-xs text-muted-foreground gap-1">
             <Clock className="h-3 w-3" />
             <span>Just updated</span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3">
             {[1,2,3,4].map(i => (
               <div key={i} className="space-y-2">
                 <div className="aspect-square bg-muted rounded-2xl animate-pulse" />
                 <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                 <div className="h-4 bg-muted rounded w-1/2 animate-pulse" />
               </div>
             ))}
          </div>
        ) : filteredListings.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredListings.map((listing) => (
              <motion.div
                key={listing.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="group"
              >
                <Link to={`/product/${listing.id}`}>
                  <Card className="overflow-hidden border-none bg-muted/30 hover:bg-muted/50 transition-colors rounded-2xl h-full flex flex-col">
                    <div className="relative aspect-square overflow-hidden">
                      <img 
                        src={listing.images[0] || 'https://placehold.co/300x300?text=No+Image'} 
                        alt={listing.title}
                        className="object-cover w-full h-full transform transition-transform group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute top-2 left-2 flex gap-1">
                        {listing.isFeatured && (
                           <Badge className="bg-accent border-none text-white text-[8px] px-1 h-4">VIP</Badge>
                        )}
                        {listing.currency === 'USD' && (
                           <Badge variant="secondary" className="text-[8px] px-1 h-4">USD</Badge>
                        )}
                      </div>
                    </div>
                    <CardHeader className="p-3 flex-1">
                      <h3 className="text-sm font-semibold line-clamp-1 group-hover:text-primary transition-colors">{listing.title}</h3>
                      <div className="flex items-center text-[10px] text-muted-foreground mt-1">
                         <MapPin className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                         <span className="truncate">{isRTL ? ARABIC_CITIES[listing.location] || listing.location : listing.location}</span>
                      </div>
                    </CardHeader>
                    <CardFooter className="px-3 pb-3 pt-0">
                       <span className="text-primary font-bold text-sm">
                         {listing.price.toLocaleString()} <span className="text-[10px] font-medium">{listing.currency}</span>
                       </span>
                    </CardFooter>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/20 rounded-2xl">
             <p className="text-muted-foreground">{t('noListings')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
