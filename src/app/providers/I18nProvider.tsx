import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nContext, type I18nContextValue } from '@/hooks/useI18n';
import {
  LOCALE_STORAGE_KEY,
  applyLocaleToDocument,
  formatLocaleCurrency,
  formatLocaleDate,
  formatLocaleNumber,
  getLocaleDirection,
  loadStoredLocale,
  translateMessage,
  type LocaleCode,
  type MessageKey,
} from '@/lib/i18n';

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: LocaleCode | undefined;
}) {
  const [locale, setLocaleState] = useState<LocaleCode>(() => initialLocale ?? loadStoredLocale());

  useEffect(() => {
    applyLocaleToDocument(locale);
  }, [locale]);

  const setLocale = useCallback((next: LocaleCode) => {
    setLocaleState(next);
    applyLocaleToDocument(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // Ignore restricted storage contexts
      }
    }
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir: getLocaleDirection(locale),
      setLocale,
      t: (key: MessageKey) => translateMessage(locale, key),
      formatNumber: (v, opts) => formatLocaleNumber(v, locale, opts),
      formatCurrency: (amount, currency = 'USD') => formatLocaleCurrency(amount, currency, locale),
      formatDate: (date, opts) => formatLocaleDate(date, locale, opts),
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
