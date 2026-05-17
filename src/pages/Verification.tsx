import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db, storage } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { 
  ShieldCheck, 
  ChevronLeft, 
  Upload, 
  Loader2, 
  UserCircle,
  FileText,
  CreditCard,
  CheckCircle2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { toast } from 'sonner';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

const Verification: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isRTL = i18n.language === 'ar';

  const [docType, setDocType] = useState<'national_id' | 'passport' | 'national_card'>('national_id');
  const [docNumber, setDocNumber] = useState('');
  const [frontImage, setFrontImage] = useState<File | null>(null);
  const [backImage, setBackImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    if (e.target.files && e.target.files[0]) {
      if (side === 'front') setFrontImage(e.target.files[0]);
      else setBackImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!docNumber) {
      toast.error(isRTL ? 'يرجى إدخال رقم المستند' : 'Please enter document number');
      return;
    }
    if (!frontImage) {
      toast.error(isRTL ? 'يرجى رفع صورة المستند (الوجه)' : 'Please upload front image');
      return;
    }
    if (docType !== 'passport' && !backImage) {
      toast.error(isRTL ? 'يرجى رفع صورة المستند (الظهر)' : 'Please upload back image');
      return;
    }

    setLoading(true);
    try {
      // Upload front image
      const frontRef = ref(storage, `verifications/${user.uid}/front_${Date.now()}`);
      await uploadBytes(frontRef, frontImage);
      const frontUrl = await getDownloadURL(frontRef);

      // Upload back image (if needed)
      let backUrl = '';
      if (backImage) {
        const backRef = ref(storage, `verifications/${user.uid}/back_${Date.now()}`);
        await uploadBytes(backRef, backImage);
        backUrl = await getDownloadURL(backRef);
      }

      // Create Verification Request
      const requestData = {
        userId: user.uid,
        userName: user.displayName,
        phoneNumber: user.phoneNumber,
        documentType: docType,
        documentNumber: docNumber,
        frontImage: frontUrl,
        backImage: backUrl,
        status: 'pending',
        submittedAt: Date.now()
      };

      await addDoc(collection(db, 'verification_requests'), requestData);

      // Update user status
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        verificationStatus: 'pending'
      });

      toast.success(isRTL ? 'تم إرسال طلب التوثيق بنجاح' : 'Verification request submitted successfully');
      navigate('/profile');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'verification_requests');
    } finally {
      setLoading(false);
    }
  };

  if (user?.verificationStatus === 'pending') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center animate-pulse">
           <ShieldCheck className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{t('pendingVerification')}</h1>
          <p className="text-muted-foreground px-10">
            {isRTL 
              ? 'لقد تم استلام طلبك وهو الآن قيد المراجعة. سيتم إشعارك فور اكتمال التوثيق.' 
              : 'Your request has been received and is currently under review. You will be notified once verified.'}
          </p>
        </div>
        <Button onClick={() => navigate('/profile')} variant="outline">
          {isRTL ? 'العودة للملف الشخصي' : 'Back to Profile'}
        </Button>
      </div>
    );
  }

  if (user?.verificationStatus === 'verified') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center">
           <CheckCircle2 className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{isRTL ? 'حسابك موثق بالفعل' : 'Already Verified'}</h1>
          <p className="text-muted-foreground px-10">
            {isRTL 
              ? 'أنت متمتع بكافة مميزات الحساب الموثق على المنصة.' 
              : 'You have full access to verified features on the platform.'}
          </p>
        </div>
        <Button onClick={() => navigate('/profile')} variant="outline">
           {isRTL ? 'العودة للملف الشخصي' : 'Back to Profile'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
           <ChevronLeft className={`h-6 w-6 ${isRTL ? 'rotate-180' : ''}`} />
        </Button>
        <h1 className="text-xl font-bold">{t('verifyIdentity')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">{t('selectDocType')}</label>
          <Select 
            value={docType} 
            onValueChange={(val: any) => setDocType(val)}
          >
            <SelectTrigger className="h-14 rounded-2xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="national_id">
                <div className="flex items-center gap-2">
                  <UserCircle className="h-4 w-4" />
                  <span>{t('nationalId')}</span>
                </div>
              </SelectItem>
              <SelectItem value="passport">
                <div className="flex items-center gap-2">
                   <FileText className="h-4 w-4" />
                   <span>{t('passport')}</span>
                </div>
              </SelectItem>
              <SelectItem value="national_card">
                <div className="flex items-center gap-2">
                   <CreditCard className="h-4 w-4" />
                   <span>{t('nationalCard')}</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label htmlFor="docNumber" className="text-sm font-medium">{t('docNumber')}</label>
          <Input 
            id="docNumber"
            className="h-14 rounded-2xl"
            placeholder={isRTL ? 'أدخل الرقم هنا...' : 'Enter number here...'}
            value={docNumber}
            onChange={(e) => setDocNumber(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('frontImage')}</label>
            <label className="flex flex-col items-center justify-center aspect-[3/2] border-2 border-dashed rounded-2xl cursor-pointer hover:bg-muted/50 transition-colors">
              {frontImage ? (
                <div className="relative w-full h-full p-2">
                   <img src={URL.createObjectURL(frontImage)} className="w-full h-full object-cover rounded-xl" />
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <span className="text-xs text-muted-foreground">{isRTL ? 'ارفع الصورة' : 'Upload'}</span>
                </>
              )}
              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'front')} />
            </label>
          </div>

          {(docType !== 'passport') && (
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('backImage')}</label>
              <label className="flex flex-col items-center justify-center aspect-[3/2] border-2 border-dashed rounded-2xl cursor-pointer hover:bg-muted/50 transition-colors">
                {backImage ? (
                  <div className="relative w-full h-full p-2">
                    <img src={URL.createObjectURL(backImage)} className="w-full h-full object-cover rounded-xl" />
                  </div>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-xs text-muted-foreground">{isRTL ? 'ارفع الصورة' : 'Upload'}</span>
                  </>
                )}
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'back')} />
              </label>
            </div>
          )}
        </div>

        <div className="bg-primary/5 p-4 rounded-2xl space-y-2">
           <h3 className="font-bold text-sm">{isRTL ? 'ملاحظات الأمان' : 'Security Notes'}</h3>
           <p className="text-xs text-muted-foreground leading-relaxed">
             {isRTL 
               ? 'سيتم استخدام مستنداتك فقط لغرض توثيق الحساب ولن يتم مشاركتها مع أي طرف ثالث. يرجى التأكد من وضوح الصورة والبيانات.' 
               : 'Your documents will be used solely for verification purposes and will not be shared with third parties. Please ensure clear images and data.'}
           </p>
        </div>

        <Button 
          type="submit" 
          className="w-full h-14 rounded-2xl text-lg font-bold"
          disabled={loading}
        >
          {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : t('submitRequest')}
        </Button>
      </form>
    </div>
  );
};

export default Verification;
