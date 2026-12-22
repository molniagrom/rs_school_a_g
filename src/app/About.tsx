import { Link } from 'react-router-dom';
import { usePreferences } from './Runtime';
import styles from './App.module.css';
export function About() {
  const { t } = usePreferences();
  return (
    <section className={styles.about}>
      <p className="eyebrow">DETROIT / EST. 2038</p>
      <h1>{t('Engineered with purpose.', 'Инженерия со смыслом.')}</h1>
      <p>
        {t(
          'We believe every component is a possibility. A steadier hand. A sharper sense. A second chance to experience the world.',
          'Мы верим, что каждый компонент — это возможность. Более уверенная рука. Более острое восприятие. Новый шанс познать мир.',
        )}
      </p>
      <img
        src="/images/thirium-regulator.jpeg"
        alt={t('Thirium regulator assembly', 'Сборка регулятора тириума')}
      />
      <h2>{t('An independent vision of 2038.', 'Независимый взгляд на 2038 год.')}</h2>
      <p>
        {t(
          'Android Biocomponents is a fictional, fan-inspired demonstration storefront and an independent educational project. It is not affiliated with Detroit: Become Human, Quantic Dream or Sony. All components, specifications and prices are fictional. No orders or payments are accepted.',
          'Android Biocomponents — вымышленный демонстрационный магазин и независимый учебный проект, вдохновлённый миром андроидов. Он не связан с Detroit: Become Human, Quantic Dream или Sony. Компоненты, характеристики и цены вымышлены. Заказы и платежи не принимаются.',
        )}
      </p>
      <Link className="primary" to="/">
        {t('Back to collection', 'Вернуться в каталог')} ↗
      </Link>
    </section>
  );
}
