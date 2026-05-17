import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy 
} from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { db } from '../lib/firebase';
import { Listing, CategoryId } from '../types';
import { CATEGORIES } from '../constants';
import { ChevronLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardFooter } from '../components/ui/card';
import { Link } from 'react-router-dom';

const CategoryPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const isRTL = i18n.language === 'ar';
  const category = CATEGORIES.find(c => c.id === categoryId);

  useEffect(() => {
    if (!categoryId) return;

    const fetchListings = async () => {
      try {
        const q = query(
          collection(db, 'listings'), 
          where('category', '==', categoryId),
          where('status', '==', 'active'),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        setListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing)));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `listings/category/${categoryId}`);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [categoryId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
          <ChevronLeft className={`h-6 w-6 ${isRTL ? 'rotate-180' : ''}`} />
        </Button>
        <h1 className="text-2xl font-bold">{category ? (isRTL ? category.nameAr : category.nameEn) : t('allCategories')}</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">{t('loading')}</div>
      ) : listings.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
           {listings.map((l) => (
             <Link key={l.id} to={`/product/${l.id}`}>
                <Card className="overflow-hidden border-none bg-muted/30 rounded-2xl h-full flex flex-col">
                  <div className="aspect-square">
                    <img src={l.images[0]} alt={l.title} className="object-cover w-full h-full" />
                  </div>
                  <CardHeader className="p-3 flex-1">
                    <h3 className="font-bold text-sm line-clamp-1">{l.title}</h3>
                    <p className="text-xs text-muted-foreground">{l.location}</p>
                  </CardHeader>
                  <CardFooter className="px-3 pb-3 pt-0">
                    <span className="text-primary font-bold text-sm">
                      {l.price.toLocaleString()} {l.currency}
                    </span>
                  </CardFooter>
                </Card>
             </Link>
           ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
           {t('noListings')}
        </div>
      )}
    </div>
  );
};

export default CategoryPage;
