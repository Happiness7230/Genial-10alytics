import { getEnv } from '@/lib/env';

export type LocaleCode = 'en' | 'fr' | 'ar';
export type TextDirection = 'ltr' | 'rtl';

export interface LocaleOption {
  code: LocaleCode;
  label: string;
  nativeLabel: string;
  dir: TextDirection;
}

export const LOCALE_OPTIONS: readonly LocaleOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'Arabic (RTL)', nativeLabel: 'العربية', dir: 'rtl' },
] as const;

export const LOCALE_STORAGE_KEY = 'genial.locale';

export function getLocaleDirection(locale: LocaleCode): TextDirection {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export function isSupportedLocale(value: unknown): value is LocaleCode {
  return value === 'en' || value === 'fr' || value === 'ar';
}

export function loadStoredLocale(): LocaleCode {
  const fallback = getEnv().VITE_DEFAULT_LOCALE;
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isSupportedLocale(raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}

export function applyLocaleToDocument(locale: LocaleCode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.documentElement.dir = getLocaleDirection(locale);
}

const MESSAGES = {
  en: {
    'nav.compass': 'Capacity Compass',
    'nav.shockRecovery': '1. Shock & Recovery',
    'nav.workforceStrain': '2. Workforce Strain',
    'nav.efficiencyLevers': '3. Efficiency Levers',
    'nav.overview': 'Overview',
    'nav.dashboard': 'Dashboard',
    'nav.users': 'Users',
    'nav.team': 'Team & Roles',
    'nav.billing': 'Billing',
    'nav.apiKeys': 'API Keys & Webhooks',
    'nav.auditLog': 'Audit Log',
    'nav.files': 'Files',
    'nav.inbox': 'Inbox',
    'nav.notifications': 'Notifications',
    'nav.work': 'Workflows',
    'nav.kanban': 'Kanban',
    'nav.calendar': 'Calendar',
    'nav.import': 'Import',
    'nav.settings': 'Settings',
    'nav.designSystem': 'Design System',
    'common.save': 'Save changes',
    'common.cancel': 'Cancel',
    'common.search': 'Search',
    'common.export': 'Export',
    'common.create': 'Create',
    'common.delete': 'Delete',
    'common.installApp': 'Install app',
    'auth.signInTitle': 'Welcome back',
    'auth.signInSubtitle': 'Sign in to your workspace with your email or SSO.',
    'auth.signUpTitle': 'Create your workspace',
    'auth.forgotTitle': 'Reset your password',
    'auth.resetTitle': 'Choose a new password',
    'dashboard.title': 'Workspace overview',
    'dashboard.subtitle': 'Real-time operational health, growth cohorts, and onboarding readiness.',
    'onboarding.title': 'Getting started checklist',
    'onboarding.subtitle': 'Complete these steps to launch your production workspace.',
  },
  fr: {
    'nav.compass': 'Capacity Compass',
    'nav.shockRecovery': '1. Choc & Reprise',
    'nav.workforceStrain': '2. Tension RH',
    'nav.efficiencyLevers': "3. Leviers d'efficience",
    'nav.overview': 'Aperçu',
    'nav.dashboard': 'Tableau de bord',
    'nav.users': 'Utilisateurs',
    'nav.team': 'Équipe & Rôles',
    'nav.billing': 'Facturation',
    'nav.apiKeys': 'Clés API & Webhooks',
    'nav.auditLog': "Journal d'audit",
    'nav.files': 'Fichiers',
    'nav.inbox': 'Messagerie',
    'nav.notifications': 'Notifications',
    'nav.work': 'Flux de travail',
    'nav.kanban': 'Kanban',
    'nav.calendar': 'Calendrier',
    'nav.import': 'Importer',
    'nav.settings': 'Paramètres',
    'nav.designSystem': 'Système de design',
    'common.save': 'Enregistrer',
    'common.cancel': 'Annuler',
    'common.search': 'Rechercher',
    'common.export': 'Exporter',
    'common.create': 'Créer',
    'common.delete': 'Supprimer',
    'common.installApp': "Installer l'application",
    'auth.signInTitle': 'Bon retour',
    'auth.signInSubtitle': 'Connectez-vous à votre espace de travail.',
    'auth.signUpTitle': 'Créer votre espace',
    'auth.forgotTitle': 'Réinitialiser le mot de passe',
    'auth.resetTitle': 'Nouveau mot de passe',
    'dashboard.title': "Vue d'ensemble",
    'dashboard.subtitle': 'Santé opérationnelle en temps réel, croissance et progression.',
    'onboarding.title': 'Liste de démarrage',
    'onboarding.subtitle': 'Complétez ces étapes pour lancer votre espace.',
  },
  ar: {
    'nav.compass': 'بوصلة السعة الصحية',
    'nav.shockRecovery': '1. الصدمة والتعافي',
    'nav.workforceStrain': '2. إجهاد القوى العاملة',
    'nav.efficiencyLevers': '3. روافع الكفاءة',
    'nav.overview': 'نظرة عامة',
    'nav.dashboard': 'لوحة التحكم',
    'nav.users': 'المستخدمون',
    'nav.team': 'الفريق والصلاحيات',
    'nav.billing': 'الفوترة',
    'nav.apiKeys': 'مفاتيح API والويب هوك',
    'nav.auditLog': 'سجل التدقيق',
    'nav.files': 'الملفات',
    'nav.inbox': 'البريد الوارد',
    'nav.notifications': 'الإشعارات',
    'nav.work': 'مسارات العمل',
    'nav.kanban': 'لوحة كانبان',
    'nav.calendar': 'التقويم',
    'nav.import': 'استيراد البيانات',
    'nav.settings': 'الإعدادات',
    'nav.designSystem': 'نظام التصميم',
    'common.save': 'حفظ التغييرات',
    'common.cancel': 'إلغاء',
    'common.search': 'بحث',
    'common.export': 'تصدير',
    'common.create': 'إنشاء',
    'common.delete': 'حذف',
    'common.installApp': 'تثبيت التطبيق',
    'auth.signInTitle': 'مرحباً بعودتك',
    'auth.signInSubtitle': 'سجّل الدخول إلى مساحة عملك.',
    'auth.signUpTitle': 'إنشاء مساحة عمل جديدة',
    'auth.forgotTitle': 'استعادة كلمة المرور',
    'auth.resetTitle': 'تعيين كلمة مرور جديدة',
    'dashboard.title': 'نظرة عامة على مساحة العمل',
    'dashboard.subtitle': 'مؤشرات الأداء الفورية ونمو الاستخدام وجاهزية الإطلاق.',
    'onboarding.title': 'قائمة البدء السريع',
    'onboarding.subtitle': 'أكمل هذه الخطوات لتجهيز مساحة العمل الإنتاجية.',
  },
} as const;

export type MessageKey = keyof typeof MESSAGES.en;

export function translateMessage(locale: LocaleCode, key: MessageKey): string {
  return MESSAGES[locale][key];
}

export function formatLocaleNumber(
  value: number,
  locale: LocaleCode,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatLocaleCurrency(
  amount: number,
  currency: string,
  locale: LocaleCode,
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatLocaleDate(
  date: Date | string | number,
  locale: LocaleCode,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
): string {
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(locale, options).format(d);
}
