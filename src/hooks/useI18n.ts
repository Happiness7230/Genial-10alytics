import { createContext, useContext } from 'react';
import type { LocaleCode, MessageKey, TextDirection } from '@/lib/i18n';

export interface I18nContextValue {
  locale: LocaleCode;
  dir: TextDirection;
  setLocale: (locale: LocaleCode) => void;
  t: (key: MessageKey) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatCurrency: (amount: number, currency?: string) => string;
  formatDate: (date: Date | string | number, options?: Intl.DateTimeFormatOptions) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider.');
  }
  return ctx;
}
