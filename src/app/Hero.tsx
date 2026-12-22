import { usePreferences } from './Runtime';
import { Icon } from '../shared/Icon';
import styles from './App.module.css';
export function Hero() {
  const { t } = usePreferences();
  return (
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className="eyebrow">
          <span className={styles.dot} /> DETROIT / EST. 2038
        </p>
        <h1>
          {t('MORE THAN', 'БОЛЬШЕ, ЧЕМ')}
          <br />
          <em>{t('MACHINE.', 'МАШИНА.')}</em>
        </h1>
        <p className={styles.heroDescription}>
          {t(
            'Precision-engineered biocomponents for those who choose to become more.',
            'Точно спроектированные биокомпоненты для тех, кто выбирает стать чем-то большим.',
          )}
        </p>
        <a href="#collection" className={styles.heroAction}>
          {t('Explore the collection', 'Открыть коллекцию')} <Icon name="arrow" />
        </a>
        <span className={styles.heroFoot}>
          01 — {t('THE NEXT GENERATION OF YOU', 'ВАША СЛЕДУЮЩАЯ ЭВОЛЮЦИЯ')}
        </span>
      </div>
      <div className={styles.heroMedia}>
        <img
          src="/images/hero.svg"
          alt={t(
            'Precision android heart assembly in a dark industrial studio',
            'Высокоточный сердечный модуль андроида в индустриальной студии',
          )}
          width="760"
          height="800"
          fetchPriority="high"
        />
        <span className={styles.heroLabel}>
          THIRIUM REGULATOR
          <br />
          <b>TR — 400</b>
        </span>
        <span className={styles.heroNote}>DESIGNED TO FEEL. BUILT TO LAST.</span>
      </div>
    </section>
  );
}
