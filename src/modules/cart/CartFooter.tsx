import { useCart, useCatalog, usePreferences } from '../../app/Runtime';
import { money } from '../../shared/format';
import { selectTotal } from './store';
import styles from './Cart.module.css';
export function CartFooter({
  openReview,
  openConfirm,
}: {
  openReview: () => void;
  openConfirm: () => void;
}) {
  const { t, currency, language } = usePreferences();
  const items = useCart((s) => s.items);
  const products = useCatalog((s) => s.products);
  const status = useCatalog((s) => s.status);
  const total = selectTotal({ items }, products, currency);
  return (
    <>
      {' '}
      <div className={styles.total}>
        <span>{t('Selection total', 'Стоимость подборки')}</span>
        <strong data-testid="cart-total">
          {status === 'ready' ? money(total, currency, language) : '—'}
        </strong>
      </div>
      <p className={styles.caption}>
        {t('Precision parts. Considered choices.', 'Точные компоненты. Осознанный выбор.')}
      </p>
      <button
        className="primary"
        type="button"
        disabled={status !== 'ready'}
        onClick={() => openReview()}
      >
        {t('Review selection', 'Просмотреть подборку')} ↗
      </button>
      <button className={styles.clear} type="button" onClick={() => openConfirm()}>
        {t('Clear cart', 'Очистить корзину')}
      </button>
    </>
  );
}
