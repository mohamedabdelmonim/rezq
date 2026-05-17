import { CategoryId } from './types';

export const CATEGORIES: { id: CategoryId; icon: string; nameEn: string; nameAr: string }[] = [
  { id: 'starlink', icon: 'Satellite', nameEn: 'Starlink Devices', nameAr: 'أجهزة ستارلينك' },
  { id: 'electronics', icon: 'Smartphone', nameEn: 'Phones & Electronics', nameAr: 'هواتف وإلكترونيات' },
  { id: 'cars', icon: 'Car', nameEn: 'Cars', nameAr: 'سيارات' },
  { id: 'real-estate', icon: 'Home', nameEn: 'Real Estate', nameAr: 'عقارات' },
  { id: 'generators', icon: 'Zap', nameEn: 'Generators & Solar', nameAr: 'مولدات وطاقة شمسية' },
  { id: 'batteries', icon: 'Battery', nameEn: 'Batteries', nameAr: 'بطاريات' },
  { id: 'internet', icon: 'Globe', nameEn: 'Internet Services', nameAr: 'خدمات الإنترنت' },
  { id: 'home', icon: 'Refrigerator', nameEn: 'Home Appliances', nameAr: 'أجهزة منزلية' },
  { id: 'jobs', icon: 'Briefcase', nameEn: 'Jobs', nameAr: 'وظائف' },
  { id: 'misc', icon: 'MoreHorizontal', nameEn: 'Miscellaneous', nameAr: 'أخرى' },
];

export const CITIES = [
  'Khartoum',
  'Omdurman',
  'Bahri',
  'Port Sudan',
  'Kassala',
  'El Obeid',
  'Nyala',
  'Wad Madani',
  'Gedaref',
  'Kosti',
  'Other'
];

export const ARABIC_CITIES: { [key: string]: string } = {
  'Khartoum': 'الخرطوم',
  'Omdurman': 'أم درمان',
  'Bahri': 'الخرطوم بحري',
  'Port Sudan': 'بورتسودان',
  'Kassala': 'كسلا',
  'El Obeid': 'الأبيض',
  'Nyala': 'نيالا',
  'Wad Madani': 'ود مدني',
  'Gedaref': 'القضارف',
  'Kosti': 'كوسـتي',
  'Other': 'أخرى'
};
