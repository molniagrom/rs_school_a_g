import { usePreferences } from './Runtime';
import styles from './App.module.css';
export function PreferenceControls() {
  const { t, language, currency, setLanguage, setCurrency } = usePreferences();
  return (
    <>
      <label className={styles.select}>
        <span className="sr-only">{t('Language', 'Язык')}</span>
        <select
          value={language}
          onChange={(event) => setLanguage(event.target.value === 'ru' ? 'ru' : 'en')}
        >
          <option value="en">EN</option>
          <option value="ru">RU</option>
        </select>
      </label>
      <label className={styles.select}>
        <span className="sr-only">{t('Currency', 'Валюта')}</span>
        <select
          value={currency}
          onChange={(event) => setCurrency(event.target.value === 'EUR' ? 'EUR' : 'USD')}
        >
          <option>USD</option>
          <option>EUR</option>
        </select>
      </label>
    </>
  );
}
