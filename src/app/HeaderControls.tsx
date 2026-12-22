import { NavLink } from 'react-router-dom';
import { usePreferences, useCart } from './Runtime';
import { useTheme } from '../modules/theme/Theme';
import { selectCount } from '../modules/cart/store';
import { Icon } from '../shared/Icon';
import { PreferenceControls } from './PreferenceControls';
import styles from './App.module.css';
export function HeaderControls({ open }: { open: () => void }) {
  const { t } = usePreferences();
  const count = useCart(selectCount);
  const { theme, toggle } = useTheme();
  return (
    <div className={styles.controls}>
      <PreferenceControls />
      <button
        type="button"
        aria-label={t('Switch theme', 'Переключить тему')}
        aria-pressed={theme === 'dark'}
        onClick={toggle}
      >
        <Icon name="sun" />
      </button>
      <NavLink
        to="/favourites"
        aria-label={t('Favourites', 'Избранное')}
        className={styles.iconLink}
      >
        <Icon name="heart" />
      </NavLink>
      <button
        className={styles.bag}
        type="button"
        aria-label={`${t('Open cart', 'Открыть корзину')} (${count})`}
        onClick={open}
      >
        <Icon name="bag" />
        <span data-testid="cart-count">{count}</span>
      </button>
    </div>
  );
}
