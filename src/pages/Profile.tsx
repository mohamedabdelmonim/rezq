import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { 
  User as UserIcon, 
  Settings, 
  Package, 
  Heart, 
  LogOut, 
  Shield, 
  HelpCircle,
  ChevronRight,
  UserCheck,
  ShieldAlert,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';

const Profile: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const isRTL = i18n.language === 'ar';

  const handleLogout = async () => {
    try {
      await auth.signOut();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (e) {
      toast.error('Failed to logout');
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <UserIcon className="h-16 w-16 text-muted-foreground" />
        <p className="text-muted-foreground">{isRTL ? 'يرجى تسجيل الدخول لعرض الملف الشخصي' : 'Please login to view profile'}</p>
        <Button onClick={() => navigate('/auth')}>{t('login')}</Button>
      </div>
    );
  }

  const menuItems = [
    { label: isRTL ? 'إعلاناتي' : 'My Listings', icon: Package, path: '/my-listings' },
    { label: t('favorites'), icon: Heart, path: '/favorites' },
    { label: t('verifyIdentity'), icon: ShieldCheck, path: '/verification', highlight: !user.isVerified && user.verificationStatus !== 'pending' },
    { label: isRTL ? 'إعدادات الحساب' : 'Account Settings', icon: Settings, path: '/settings' },
    { label: isRTL ? 'مركز المساعدة' : 'Help Center', icon: HelpCircle, path: '/help' },
  ];

  if (user.role === 'admin') {
    menuItems.unshift({ label: t('admin'), icon: Shield, path: '/admin' });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-4 py-6">
        <div className="relative">
          <Avatar className="h-24 w-24 border-4 border-primary/20">
            <AvatarImage src={user.photoURL} />
            <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
              {user.displayName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className={`absolute bottom-0 right-0 p-1 rounded-full border-2 border-background ${user.isVerified ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
             {user.isVerified ? <UserCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold">{user.displayName}</h2>
          <p className="text-sm text-muted-foreground">{user.phoneNumber}</p>
          <div className="flex gap-2 justify-center mt-2">
            {user.role === 'admin' && (
              <Badge variant="outline">Admin</Badge>
            )}
            {user.isVerified ? (
              <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                <ShieldCheck className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                {t('verified')}
              </Badge>
            ) : user.verificationStatus === 'pending' ? (
              <Badge variant="secondary" className="bg-orange-500/10 text-orange-500 border-orange-500/20 hover:bg-orange-500/10">
                <Clock className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                {t('pendingVerification')}
              </Badge>
            ) : (
              <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/10">
                 <ShieldAlert className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                 {isRTL ? 'غير موثق' : 'Not Verified'}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="bg-muted/30 rounded-3xl overflow-hidden divide-y divide-muted/50 border border-muted/50">
        {menuItems.map((item, idx) => (
          <button
            key={idx}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors ${item.highlight ? 'bg-primary/5' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.highlight ? 'bg-primary/10 text-primary' : 'bg-background text-muted-foreground'}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <span className={`font-medium ${item.highlight ? 'text-primary font-bold' : ''}`}>{item.label}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
               {item.highlight && <Badge className="text-[8px] h-4 px-1">{isRTL ? 'مهم' : 'New'}</Badge>}
               <ChevronRight className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
            </div>
          </button>
        ))}
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-between p-4 hover:bg-destructive/5 transition-colors text-destructive"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-destructive/10 rounded-xl flex items-center justify-center">
              <LogOut className="h-5 w-5" />
            </div>
            <span className="font-semibold">{t('logout')}</span>
          </div>
          <ChevronRight className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <div className="text-center pt-8">
        <p className="text-[10px] text-muted-foreground uppercase opacity-50 tracking-widest">
           Rezq Marketplace v1.0.0
        </p>
      </div>
    </div>
  );
};

export default Profile;
