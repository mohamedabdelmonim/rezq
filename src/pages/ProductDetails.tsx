import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  doc, 
  getDoc, 
  updateDoc, 
  increment,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { 
  Share2, 
  Heart, 
  MessageSquare, 
  Phone, 
  Flag, 
  MapPin, 
  Clock, 
  ChevronLeft,
  User,
  ShieldCheck,
  Eye,
  Send
} from 'lucide-react';
import { db } from '../lib/firebase';
import { Listing, Chat } from '../types';
import { ARABIC_CITIES } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

const ProductDetails: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  const isRTL = i18n.language === 'ar';

  useEffect(() => {
    if (user && productId) {
      setIsFavorite(user.favorites.includes(productId));
    }
  }, [user, productId]);

  useEffect(() => {
    if (!productId) return;

    const fetchListing = async () => {
      try {
        const docRef = doc(db, 'listings', productId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data() as Listing;
          setListing({ ...data, id: docSnap.id });
          
          // Increment views
          updateDoc(docRef, { views: increment(1) }).catch(err => {
            console.error('Failed to increment views:', err);
          });
        } else {
          toast.error('Listing not found');
          navigate('/');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `listings/${productId}`);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [productId, navigate]);

  const toggleFavorite = async () => {
    if (!user || !productId) {
      navigate('/auth');
      return;
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      if (isFavorite) {
        await updateDoc(userRef, {
          favorites: arrayRemove(productId)
        });
        toast.success(isRTL ? 'تم الإزالة من المفضلة' : 'Removed from favorites');
      } else {
        await updateDoc(userRef, {
          favorites: arrayUnion(productId)
        });
        toast.success(isRTL ? 'تم الإضافة للمفضلة' : 'Added to favorites');
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleWhatsApp = () => {
    if (!listing) return;
    const message = encodeURIComponent(`Hello, I'm interested in your listing: ${listing.title} on Rezq.`);
    window.open(`https://wa.me/${listing.whatsapp.replace('+', '')}?text=${message}`, '_blank');
  };

  const handleStartChat = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!listing) return;
    if (user.uid === listing.sellerId) {
      toast.error('You cannot chat with yourself');
      return;
    }

    try {
      // Check if chat already exists
      const chatsRef = collection(db, 'chats');
      const q = query(
        chatsRef, 
        where('participants', 'array-contains', user.uid),
        where('listingId', '==', listing.id)
      );
      const querySnapshot = await getDocs(q);
      
      let chatId;
      if (!querySnapshot.empty) {
        chatId = querySnapshot.docs[0].id;
      } else {
        const newChat: Omit<Chat, 'id'> = {
          participants: [user.uid, listing.sellerId],
          listingId: listing.id,
          listingTitle: listing.title,
          lastMessage: '',
          lastTimestamp: Date.now(),
        };
        const docRef = await addDoc(chatsRef, newChat);
        chatId = docRef.id;
      }
      
      navigate(`/chat/${chatId}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'chats');
    }
  };

  const shareListing = () => {
    if (navigator.share) {
      navigator.share({
        title: listing?.title,
        text: listing?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="aspect-[4/3] bg-muted rounded-3xl" />
      <div className="h-8 bg-muted rounded w-3/4" />
      <div className="h-4 bg-muted rounded w-1/4" />
      <div className="h-32 bg-muted rounded" />
    </div>
  );

  if (!listing) return null;

  return (
    <div className="pb-24 space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
          <ChevronLeft className={`h-6 w-6 ${isRTL ? 'rotate-180' : ''}`} />
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={shareListing} className="rounded-full">
            <Share2 className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleFavorite} className="rounded-full">
            <Heart className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="relative group">
        <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-muted">
           <AnimatePresence mode="wait">
             <motion.img
               key={currentImage}
               src={listing.images[currentImage] || 'https://placehold.co/800x600?text=No+Image'}
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="w-full h-full object-cover"
             />
           </AnimatePresence>
        </div>
        
        {/* Gallery Thumbnails Overlay */}
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
          {listing.images.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentImage(idx)}
              className={`w-2 h-2 rounded-full transition-all ${idx === currentImage ? 'bg-white w-6' : 'bg-white/50'}`}
            />
          ))}
        </div>
      </div>

      {/* Title and Price */}
      <div className="space-y-2">
        <div className="flex justify-between items-start gap-4">
          <h1 className="text-2xl font-bold text-foreground leading-tight">{listing.title}</h1>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{listing.price.toLocaleString()}</div>
            <div className="text-sm font-medium text-muted-foreground uppercase">{listing.currency}</div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground pt-2">
           <div className="flex items-center gap-1">
             <MapPin className="h-4 w-4" />
             <span>{isRTL ? ARABIC_CITIES[listing.location] || listing.location : listing.location}</span>
           </div>
           <div className="flex items-center gap-1">
             <Clock className="h-4 w-4" />
             <span>{new Date(listing.createdAt).toLocaleDateString(i18n.language)}</span>
           </div>
           <div className="flex items-center gap-1">
             <Eye className="h-4 w-4" />
             <span>{listing.views} {isRTL ? 'مشاهدات' : 'views'}</span>
           </div>
        </div>
      </div>

      <Separator />

      {/* Seller Info */}
      <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-primary/20">
            <AvatarImage src={listing.sellerPhoto} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold">
              {listing.sellerName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-bold">{listing.sellerName}</span>
              <ShieldCheck className="h-4 w-4 text-blue-500" />
            </div>
            <p className="text-xs text-muted-foreground">{isRTL ? 'البائع موثوق' : 'Verified Seller'}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="rounded-full">
           {isRTL ? 'عرض الملف' : 'View Profile'}
        </Button>
      </div>

      {/* Description */}
      <div className="space-y-3">
        <h3 className="font-bold text-lg">{t('description')}</h3>
        <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {listing.description}
        </p>
      </div>

      {/* Actions (Sticky Bottom) */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t flex gap-3 max-w-lg mx-auto z-50">
        <Button className="flex-1 h-12 rounded-xl text-lg font-bold gap-2" onClick={handleStartChat}>
          <MessageSquare className="h-5 w-5" />
          {t('chats')}
        </Button>
        <Button variant="secondary" className="flex-1 h-12 rounded-xl text-lg font-bold gap-2 bg-[#25D366] text-white hover:bg-[#128C7E]" onClick={handleWhatsApp}>
          <Phone className="h-5 w-5" />
          WhatsApp
        </Button>
      </div>

      {/* Report Button */}
      <div className="flex justify-center pt-8">
         <Button variant="ghost" size="sm" className="text-destructive gap-2">
           <Flag className="h-4 w-4" />
           {t('report')}
         </Button>
      </div>
    </div>
  );
};

export default ProductDetails;
