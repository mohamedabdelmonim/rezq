import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  PlusCircle, 
  MessageSquare, 
  Heart, 
  User, 
  Search, 
  Bell,
  Menu,
  Languages
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';
import { 
  Avatar, 
  AvatarFallback, 
  AvatarImage 
} from './ui/avatar';
import { motion, AnimatePresence } from 'motion/react';

export const Layout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const isRTL = i18n.language === 'ar';

  const toggleLanguage = () => {
    const newLang = i18n.language === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(newLang);
    document.dir = newLang === 'ar' ? 'rtl' : 'ltr';
  };

  const navItems = [
    { label: t('newest'), icon: Home, path: '/' },
    { label: t('favorites'), icon: Heart, path: '/favorites' },
    { label: t('sell'), icon: PlusCircle, path: '/add', primary: true },
    { label: t('chats'), icon: MessageSquare, path: '/chats' },
    { label: t('profile'), icon: User, path: '/profile' },
  ];

  return (
    <div className={`min-h-screen bg-background flex flex-col ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center space-x-2 rtl:space-x-reverse">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">R</span>
              </div>
              <span className="inline-block font-bold text-xl text-primary">{t('appName')}</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={toggleLanguage} className="rounded-full">
              <Languages className="h-5 w-5" />
            </Button>
            
            <Link to="/notifications">
              <Button variant="ghost" size="icon" className="rounded-full relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full"></span>
              </Button>
            </Link>

            {!user && (
              <Button variant="outline" size="sm" onClick={() => navigate('/auth')}>
                {t('login')}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="container px-4 py-4 mx-auto"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background border-t">
        <div className="grid h-full max-w-lg grid-cols-5 mx-auto font-medium">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            if (item.primary) {
              return (
                <Link key={item.path} to={item.path} className="inline-flex flex-col items-center justify-center px-5 group">
                  <div className="mb-8 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white shadow-lg shadow-primary/30 transform transition-transform active:scale-95">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="absolute bottom-2 text-xs text-primary">{item.label}</span>
                </Link>
              );
            }

            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`inline-flex flex-col items-center justify-center px-5 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
              >
                <Icon className={`w-6 h-6 mb-1 ${isActive ? 'fill-current' : ''}`} />
                <span className="text-[10px] sm:text-xs">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
