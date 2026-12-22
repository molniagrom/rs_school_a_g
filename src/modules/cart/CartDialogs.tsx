import { useCart, useCatalog, usePreferences } from '../../app/Runtime';
import { money } from '../../shared/format';
import { Dialog } from '../../shared/Dialog';
import { selectTotal } from './store';
import styles from './Cart.module.css';
export function ConfirmClear({ close }: { close: () => void }) {
  const { t } = usePreferences();
  const clear = useCart((s) => s.clear);
  return (
    <Dialog title={t('Clear your selection?', 'Очистить подборку?')} close={() => close()}>
      <p>
        {t('All selected components will be removed.', 'Все выбранные компоненты будут удалены.')}
      </p>
      <div className={styles.actions}>
        <button type="button" onClick={() => close()}>
          {t('Keep selection', 'Сохранить подборку')}
        </button>
        <button
          type="button"
          className="primary"
          onClick={() => {
            clear();
            close();
          }}
        >
          {t('Confirm clear', 'Подтвердить очистку')}
        </button>
      </div>
    </Dialog>
  );
}
export function ReviewSelection({ close }: { close: () => void }) {
  const { t, language, currency } = usePreferences();
  const items = useCart((s) => s.items);
  const products = useCatalog((s) => s.products);
  const total = selectTotal({ items }, products, currency);
  return (
    <Dialog title={t('Your next evolution.', 'Ваша следующая эволюция.')} close={() => close()}>
      <p>
        {t(
          'A considered selection of precision-engineered components.',
          'Продуманная подборка точно спроектированных компонентов.',
        )}
      </p>
      <ul className={styles.review}>
        {Object.values(items).map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          return product ? (
            <li key={item.productId}>
              {product.name[language]} × {item.quantity}
              <span>{money(product.prices[currency] * item.quantity, currency, language)}</span>
            </li>
          ) : null;
        })}
      </ul>
      <p className={styles.total}>
        <span>{t('Total', 'Итого')}</span>
        <strong>{money(total, currency, language)}</strong>
      </p>
      <p>
        {t(
          'This is a demonstration storefront. Ordering and payment are unavailable.',
          'Это демонстрационный магазин. Оформление заказов и оплата недоступны.',
        )}
      </p>
      <button className="primary" type="button" onClick={() => close()}>
        {t('Continue browsing', 'Продолжить просмотр')}
      </button>
    </Dialog>
  );
}
