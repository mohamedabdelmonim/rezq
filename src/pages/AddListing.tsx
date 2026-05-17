import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  getDoc 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from 'firebase/storage';
import { 
  Camera, 
  X, 
  MapPin, 
  Tag as TagIcon, 
  DollarSign, 
  Hash,
  ChevronLeft,
  Loader2,
  PlusCircle
} from 'lucide-react';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Listing, CategoryId, Currency } from '../types';
import { CATEGORIES, CITIES, ARABIC_CITIES } from '../constants';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { toast } from 'sonner';

const AddListing: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  const isRTL = i18n.language === 'ar';

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    currency: 'SDG' as Currency,
    category: '' as CategoryId,
    location: '',
    whatsapp: '',
  });

  const [images, setImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (!user) {
      if (!fetching) navigate('/auth');
      return;
    }

    if (productId) {
      setFetching(true);
      const fetchListing = async () => {
        try {
          const docRef = doc(db, 'listings', productId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as Listing;
            if (data.sellerId !== user.uid) {
               toast.error('Unauthorized');
               navigate('/');
               return;
            }
            setFormData({
              title: data.title,
              description: data.description,
              price: data.price.toString(),
              currency: data.currency,
              category: data.category,
              location: data.location,
              whatsapp: data.whatsapp,
            });
            setImages(data.images);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `listings/${productId}`);
        } finally {
          setFetching(false);
        }
      };
      fetchListing();
    }
  }, [productId, user, navigate]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (images.length >= 5) {
      toast.error('Limit 5 images');
      return;
    }

    setUploadingImage(true);
    // Simulate upload for immediate UI feedback given the environment
    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      setImages(prev => [...prev, url]);
      setUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.title || !formData.price || !formData.category || !formData.location || images.length === 0) {
      toast.error('Please fill all mandatory fields and add at least 1 image');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        currency: formData.currency,
        category: formData.category,
        location: formData.location,
        whatsapp: formData.whatsapp,
        images: images,
        sellerId: user.uid,
        sellerName: user.displayName,
        sellerPhoto: user.photoURL || '',
        createdAt: Date.now(),
        isFeatured: false,
        status: 'active' as const,
        views: 0
      };

      if (productId) {
        await updateDoc(doc(db, 'listings', productId), {
          ...payload,
          updatedAt: Date.now()
        });
        toast.success('Listing updated successfully!');
      } else {
        await addDoc(collection(db, 'listings'), payload);
        toast.success('Listing posted successfully!');
      }
      
      navigate('/');
    } catch (error) {
      handleFirestoreError(error, productId ? OperationType.UPDATE : OperationType.CREATE, 'listings');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;

  return (
    <div className="pb-10 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
          <ChevronLeft className={`h-6 w-6 ${isRTL ? 'rotate-180' : ''}`} />
        </Button>
        <h1 className="text-2xl font-bold">{productId ? t('editListing') : t('addListing')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Grid */}
        <div className="space-y-3">
          <label className="text-sm font-bold flex items-center gap-2">
            <Camera className="h-4 w-4" />
            {t('images')} ({images.length}/5)
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {images.map((img, idx) => (
              <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border bg-muted">
                <img src={img} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 bg-black/50 p-1 rounded-full text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {images.length < 5 && (
              <label className="aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                {uploadingImage ? <Loader2 className="animate-spin h-6 w-6 text-primary" /> : <PlusCircle className="h-6 w-6 text-muted-foreground" />}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground">{t('uploadUpTo5')}</p>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <label className="text-sm font-bold">{t('title')}*</label>
          <Input 
            required 
            placeholder={isRTL ? 'مثلاً: آيفون 15 برو 256 جيجا' : 'e.g. iPhone 15 Pro 256GB'}
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className="rounded-xl h-12"
          />
        </div>

        {/* Price & Currency */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold">{t('price')}*</label>
            <div className="relative">
              <span className={`absolute top-3 ${isRTL ? 'right-3' : 'left-3'} text-muted-foreground`}>
                <DollarSign className="h-5 w-5" />
              </span>
              <Input 
                type="number" 
                required 
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                className={`${isRTL ? 'pr-10' : 'pl-10'} rounded-xl h-12`}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">{t('currency')}</label>
            <Select 
              value={formData.currency} 
              onValueChange={(val: Currency) => setFormData(prev => ({ ...prev, currency: val }))}
            >
              <SelectTrigger className="rounded-xl h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SDG">{isRTL ? 'جنيه سوداني (SDG)' : 'SDG'}</SelectItem>
                <SelectItem value="USD">{isRTL ? 'دولار (USD)' : 'USD'}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Category */}
        <div className="space-y-2">
          <label className="text-sm font-bold">{t('category')}*</label>
          <Select 
            required
            value={formData.category} 
            onValueChange={(val: CategoryId) => setFormData(prev => ({ ...prev, category: val }))}
          >
            <SelectTrigger className="rounded-xl h-12">
              <SelectValue placeholder={t('category')} />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(cat => (
                <SelectItem key={cat.id} value={cat.id}>
                  {isRTL ? cat.nameAr : cat.nameEn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Location */}
        <div className="space-y-2">
          <label className="text-sm font-bold">{t('location')}*</label>
          <Select 
            required
            value={formData.location} 
            onValueChange={(val) => setFormData(prev => ({ ...prev, location: val }))}
          >
            <SelectTrigger className="rounded-xl h-12">
              <SelectValue placeholder={t('location')} />
            </SelectTrigger>
            <SelectContent>
              {CITIES.map(city => (
                <SelectItem key={city} value={city}>
                  {isRTL ? ARABIC_CITIES[city] : city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* WhatsApp */}
        <div className="space-y-2">
          <label className="text-sm font-bold">{t('whatsapp')}*</label>
          <Input 
            required 
            placeholder="+249 XXXXXXXXX"
            value={formData.whatsapp}
            onChange={(e) => setFormData(prev => ({ ...prev, whatsapp: e.target.value }))}
            className="rounded-xl h-12"
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="text-sm font-bold">{t('description')}</label>
          <Textarea 
            placeholder={isRTL ? 'اكتب تفاصيل أكثر عن المنتج...' : 'Write more details about the product...'}
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="rounded-xl min-h-[120px]"
          />
        </div>

        <Button 
          type="submit" 
          className="w-full h-14 rounded-2xl text-xl font-bold shadow-lg shadow-primary/20"
          disabled={loading}
        >
          {loading ? t('loading') : (productId ? t('save') : t('postNow'))}
        </Button>
      </form>
    </div>
  );
};

export default AddListing;
