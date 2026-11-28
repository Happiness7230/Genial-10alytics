import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '@/app/providers/I18nProvider';
import { useI18n } from '@/hooks/useI18n';
import {
  LOCALE_STORAGE_KEY,
  formatLocaleCurrency,
  getLocaleDirection,
  translateMessage,
} from '@/lib/i18n';

function LocaleProbe() {
  const { locale, dir, setLocale, t, formatCurrency } = useI18n();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="dir">{dir}</span>
      <span data-testid="title">{t('dashboard.title')}</span>
      <span data-testid="price">{formatCurrency(49, 'USD')}</span>
      <button
        type="button"
        onClick={() => {
          setLocale('ar');
        }}
      >
        Switch Arabic
      </button>
      <button
        type="button"
        onClick={() => {
          setLocale('fr');
        }}
      >
        Switch French
      </button>
    </div>
  );
}

afterEach(() => {
  window.localStorage.removeItem(LOCALE_STORAGE_KEY);
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
});

describe('Phase 10 i18n & RTL support', () => {
  it('resolves RTL direction for Arabic and translates en/fr/ar dictionaries', () => {
    expect(getLocaleDirection('en')).toBe('ltr');
    expect(getLocaleDirection('fr')).toBe('ltr');
    expect(getLocaleDirection('ar')).toBe('rtl');
    expect(translateMessage('fr', 'nav.billing')).toBe('Facturation');
    expect(translateMessage('ar', 'nav.billing')).toBe('الفوترة');
    expect(formatLocaleCurrency(120, 'USD', 'en')).toContain('120');
  });

  it('syncs document dir="rtl" and lang="ar" when switching locale in I18nProvider', () => {
    render(
      <I18nProvider initialLocale="en">
        <LocaleProbe />
      </I18nProvider>,
    );

    expect(screen.getByTestId('dir').textContent).toBe('ltr');
    expect(document.documentElement.dir).toBe('ltr');

    fireEvent.click(screen.getByRole('button', { name: 'Switch Arabic' }));
    expect(screen.getByTestId('locale').textContent).toBe('ar');
    expect(screen.getByTestId('dir').textContent).toBe('rtl');
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');

    fireEvent.click(screen.getByRole('button', { name: 'Switch French' }));
    expect(document.documentElement.dir).toBe('ltr');
    expect(screen.getByTestId('title').textContent).toBe("Vue d'ensemble");
  });
});
