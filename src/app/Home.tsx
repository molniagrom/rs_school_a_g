import { Link } from 'react-router-dom';
import { usePreferences, useCatalog } from './Runtime';
import { Hero } from './Hero';
import styles from './App.module.css';
import { Catalog } from '../modules/catalog/Catalog';
export function Home() {
  const { t } = usePreferences();
  const products = useCatalog((state) => state.products);
  return (
    <>
      <Hero />
      <div className={styles.manifesto}>
        <span>◈ {t('PRECISION WITHOUT COMPROMISE', 'ТОЧНОСТЬ БЕЗ КОМПРОМИССОВ')}</span>
        <span>↗ {t('BUILT FOR YOUR NEXT CHAPTER', 'ДЛЯ НОВОЙ ГЛАВЫ ВАШЕЙ ЖИЗНИ')}</span>
        <span>◎ {t('CALIBRATED IN DETROIT', 'ОТКАЛИБРОВАНО В ДЕТРОЙТЕ')}</span>
      </div>
      <section id="collection" className={styles.collection}>
        <div className={styles.sectionHeading}>
          <div>
            <p className="eyebrow">{t('THE COMPONENT ARCHIVE', 'АРХИВ КОМПОНЕНТОВ')}</p>
            <h2>{t('Built to become.', 'Созданы стать большим.')}</h2>
          </div>
          <span>
            {String(products.length).padStart(2, '0')} {t('COMPONENTS', 'КОМПОНЕНТОВ')} ↙
          </span>
        </div>
        <Catalog />
      </section>
      <section className={styles.statement}>
        <p className="eyebrow">{t('OUR PHILOSOPHY', 'НАША ФИЛОСОФИЯ')}</p>
        <h2>
          {t('More than a replacement.', 'Больше, чем замена.')}
          <br />
          <span>{t('A new possibility.', 'Новая возможность.')}</span>
        </h2>
        <Link to="/about">{t('Discover our philosophy', 'Узнать нашу философию')} ↗</Link>
      </section>
    </>
  );
}
