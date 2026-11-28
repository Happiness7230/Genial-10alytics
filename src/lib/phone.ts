export interface CountryDialCode {
  iso: string;
  name: string;
  dialCode: string;
}

export const PHONE_COUNTRIES: readonly CountryDialCode[] = [
  { iso: 'US', name: 'United States', dialCode: '+1' },
  { iso: 'GB', name: 'United Kingdom', dialCode: '+44' },
  { iso: 'FR', name: 'France', dialCode: '+33' },
  { iso: 'DE', name: 'Germany', dialCode: '+49' },
  { iso: 'NG', name: 'Nigeria', dialCode: '+234' },
  { iso: 'CA', name: 'Canada', dialCode: '+1' },
  { iso: 'AE', name: 'United Arab Emirates', dialCode: '+971' },
  { iso: 'SA', name: 'Saudi Arabia', dialCode: '+966' },
  { iso: 'JP', name: 'Japan', dialCode: '+81' },
] as const;

export function toE164(dialCode: string, nationalDigits: string): string {
  const digits = nationalDigits.replace(/\D/g, '');
  if (!digits) return '';
  const strippedLeadingZero = digits.startsWith('0') && dialCode !== '+1' ? digits.slice(1) : digits;
  return `${dialCode}${strippedLeadingZero}`;
}

export function isValidE164(e164: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(e164);
}
