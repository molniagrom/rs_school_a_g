import { HeaderControls } from './HeaderControls';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { usePreferences } from './Runtime';
import { Cart } from '../modules/cart/Cart';
import { Dialog } from '../shared/Dialog';
import { Icon } from '../shared/Icon';
import styles from './App.module.css';
export function Header() {
  const { t } = usePreferences();
  const [drawer, setDrawer] = useState(false);
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label="Android Biocomponents home">
        <span className={styles.mark}>A↗</span>
        <span>
          ANDROID<span>BIOCOMPONENTS</span>
        </span>
      </Link>
      <nav aria-label={t('Main navigation', 'Главная навигация')}>
        <NavLink to="/" end>
          {t('Collection', 'Каталог')}
        </NavLink>
        <NavLink to="/about">{t('Our philosophy', 'Философия')}</NavLink>
      </nav>
      <HeaderControls open={() => setDrawer(true)} />
      {drawer && (
        <Dialog drawer title={t('Your selection', 'Ваша подборка')} close={() => setDrawer(false)}>
          <Cart onNavigate={() => setDrawer(false)} />
          <Link className={styles.cartLink} to="/cart" onClick={() => setDrawer(false)}>
            {t('View full cart', 'Открыть корзину')} <Icon name="arrow" />
          </Link>
        </Dialog>
      )}
    </header>
  );
}
