import type { Currency, Language } from '../modules/preferences/store';
export function money(cents: number, currency: Currency, language: Language) {
  return new Intl.NumberFormat(language === 'en' ? 'en-US' : 'ru-RU', {
    style: 'currency',
    currency,
  }).format(cents / 100);
}
