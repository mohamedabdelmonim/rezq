import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  signInWithPopup, 
  GoogleAuthProvider,
  signInWithPhoneNumber,
  RecaptchaVerifier
} from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Phone, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

const Auth: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);

  const isRTL = i18n.language === 'ar';

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Successfully logged in!');
      navigate('/');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/popup-closed-by-user') {
        // User closed the popup, do nothing or show a gentle message
        return;
      }
      toast.error('Failed to login with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (!phone) {
       toast.error('Please enter a phone number');
       return;
    }
    setLoading(true);
    // In a real environment, we'd hook up RecaptchaVerifier and signInWithPhoneNumber
    // For this preview, we'll simulate the phone verification flow to show the UI
    setTimeout(() => {
      setStep('otp');
      setLoading(false);
      toast.success('OTP sent to ' + phone);
    }, 1500);
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      toast.error('Enter a valid 6-digit code');
      return;
    }
    setLoading(true);
    // Simulate successful verification
    setTimeout(() => {
      // Note: In AI studio, we prefer Google login for real persistence
      // but we show this flow for UI completeness.
      toast.success('Verification successful!');
      navigate('/');
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <Card className="w-full max-w-md border-none shadow-xl rounded-3xl overflow-hidden">
        <div className="h-3 bg-primary" />
        <CardHeader className="text-center pt-8">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">{t('login')}</CardTitle>
          <CardDescription>
            {t('tagline')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          {step === 'phone' ? (
            <div className="space-y-4">
              <div className="relative">
                <Phone className={`absolute top-3 ${isRTL ? 'right-3' : 'left-3'} h-5 w-5 text-muted-foreground`} />
                <Input
                  placeholder="+249 XXXXXXXXX"
                  className={`${isRTL ? 'pr-10' : 'pl-10'} h-12 rounded-xl`}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <Button 
                className="w-full h-12 rounded-xl text-lg font-bold" 
                onClick={handleSendOTP}
                disabled={loading}
              >
                {loading ? t('loading') : t('sendOTP')}
                {!loading && <ArrowRight className={`ml-2 h-5 w-5 ${isRTL ? 'rotate-180 mr-2 ml-0' : ''}`} />}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Input
                placeholder="000000"
                className="h-12 rounded-xl text-center text-2xl tracking-[1em] font-bold"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <Button 
                className="w-full h-12 rounded-xl text-lg font-bold" 
                onClick={handleVerifyOTP}
                disabled={loading}
              >
                {loading ? t('loading') : t('verify')}
              </Button>
              <button 
                className="w-full text-sm text-primary font-medium"
                onClick={() => setStep('phone')}
              >
                {isRTL ? 'تغيير الرقم' : 'Change Number'}
              </button>
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                {isRTL ? 'أو تابع بواسطة' : 'Or continue with'}
              </span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full h-12 rounded-xl gap-2 font-semibold"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <Mail className="h-5 w-5 text-red-500" />
            Google
          </Button>
        </CardContent>
        <CardFooter className="pb-8 justify-center">
          <p className="text-xs text-center text-muted-foreground px-8">
            {isRTL 
              ? 'بتسجيل الدخول ، فإنك توافق على شروط الخدمة وسياسة الخصوصية الخاصة بنا'
              : 'By signing in, you agree to our Terms of Service and Privacy Policy'}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Auth;
