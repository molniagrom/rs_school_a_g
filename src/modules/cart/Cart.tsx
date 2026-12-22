import { CartRow } from './CartRow';
import { CartFooter } from './CartFooter';
import { ConfirmClear, ReviewSelection } from './CartDialogs';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart, useCatalog, usePreferences } from '../../app/Runtime';
import { selectCount } from './store';
import styles from './Cart.module.css';

export function Cart({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = usePreferences();
  const items = useCart((state) => state.items);
  const count = useCart(selectCount);
  const products = useCatalog((state) => state.products);
  const status = useCatalog((state) => state.status);
  const [confirm, setConfirm] = useState(false);
  const [review, setReview] = useState(false);
  if (count === 0) return <EmptyCart onNavigate={onNavigate} />;
  return (
    <div className={styles.cart}>
      <p className="eyebrow">
        {count} {t('COMPONENTS SELECTED', 'КОМПОНЕНТОВ ВЫБРАНО')}
      </p>
      {status === 'ready' ? (
        Object.values(items).map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          if (!product) return null;
          return (
            <CartRow
              key={product.id}
              product={product}
              quantity={item.quantity}
              onNavigate={onNavigate}
            />
          );
        })
      ) : (
        <output>
          {t(
            'Your selection is saved. Product details and totals are awaiting the catalogue.',
            'Подборка сохранена. Данные товаров и сумма появятся после загрузки каталога.',
          )}
        </output>
      )}
      <CartFooter openReview={() => setReview(true)} openConfirm={() => setConfirm(true)} />
      {confirm && <ConfirmClear close={() => setConfirm(false)} />}
      {review && <ReviewSelection close={() => setReview(false)} />}
    </div>
  );
}

function EmptyCart({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = usePreferences();
  return (
    <div className={styles.empty}>
      <svg aria-hidden="true" viewBox="0 0 160 160" width="130">
        <path
          d="M45 53h70l9 82H36l9-82Zm18 0V36a17 17 0 0 1 34 0v17M64 88l16 10 16-10M80 98v17"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="80" cy="101" r="52" fill="none" stroke="currentColor" strokeDasharray="2 6" />
      </svg>
      <h2>{t('A clean slate.', 'Всё начинается с выбора.')}</h2>
      <p>
        {t(
          'Your next upgrade is waiting in the collection.',
          'Ваш следующий апгрейд ждёт в каталоге.',
        )}
      </p>
      <Link to="/" className="primary" onClick={onNavigate}>
        {t('Explore components', 'Смотреть компоненты')} ↗
      </Link>
    </div>
  );
}
