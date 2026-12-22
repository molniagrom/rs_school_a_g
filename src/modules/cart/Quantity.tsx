import { useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useCart, usePreferences } from '../../app/Runtime';
import type { Product } from '../catalog/model';
import styles from './Quantity.module.css';

export function Quantity({ product }: { product: Product }) {
  const { t, language } = usePreferences();
  const quantity = useCart((state) => state.items[product.id]?.quantity ?? 0);
  const { add, change } = useCart(
    useShallow((state) => ({ add: state.add, change: state.change })),
  );
  const plus = useRef<HTMLButtonElement>(null);
  const decrease = () => {
    if (quantity === 1) plus.current?.focus();
    change(product.id, quantity - 1);
  };
  return (
    <div className={`${styles.control} ${quantity === 0 ? styles.adding : ''}`}>
      {quantity > 0 && (
        <button
          key="decrease"
          type="button"
          onClick={decrease}
          aria-label={`${t('Decrease', 'Уменьшить')} ${product.name[language]}`}
        >
          −
        </button>
      )}
      {quantity > 0 && (
        <output key="quantity" aria-label={t('Quantity', 'Количество')}>
          {quantity}
        </output>
      )}
      <button
        key="increase"
        ref={plus}
        type="button"
        disabled={quantity >= product.stock}
        onClick={() => add(product.id)}
        aria-label={
          quantity > 0 ? `${t('Increase', 'Увеличить')} ${product.name[language]}` : undefined
        }
      >
        {quantity > 0 ? (
          '+'
        ) : (
          <>
            {t('Add to cart', 'В корзину')} <span>+</span>
          </>
        )}
      </button>
    </div>
  );
}
