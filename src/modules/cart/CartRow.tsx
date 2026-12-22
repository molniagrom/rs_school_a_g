import { Link } from 'react-router-dom';
import { useCart, usePreferences } from '../../app/Runtime';
import { money } from '../../shared/format';
import { Quantity } from './Quantity';
import type { Product } from '../catalog/model';
import styles from './Cart.module.css';
export function CartRow({
  product,
  quantity,
  onNavigate,
}: {
  product: Product;
  quantity: number;
  onNavigate?: () => void;
}) {
  const { t, language, currency } = usePreferences();
  const remove = useCart((state) => state.remove);
  return (
    <article className={styles.row} aria-label={product.name[language]}>
      <Link to={`/products/${product.id}`} onClick={onNavigate}>
        <img src={product.image} alt={product.name[language]} width="88" height="108" />
      </Link>
      <div className={styles.rowBody}>
        <span className="eyebrow">{product.code}</span>
        <Link to={`/products/${product.id}`} onClick={onNavigate}>
          {product.name[language]}
        </Link>
        <span>{money(product.prices[currency] * quantity, currency, language)}</span>
        <Quantity product={product} />
      </div>
      <button
        type="button"
        className={styles.remove}
        onClick={() => remove(product.id)}
        aria-label={`${t('Remove', 'Удалить')} ${product.name[language]}`}
      >
        ×
      </button>
    </article>
  );
}
