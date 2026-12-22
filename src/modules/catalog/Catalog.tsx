import { memo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCatalog, usePreferences } from '../../app/Runtime';
import type { Product } from './model';
import { Quantity } from '../cart/Quantity';
import { Icon } from '../../shared/Icon';
import { money } from '../../shared/format';
import styles from './Catalog.module.css';

function ProductMedia({ product, index }: { product: Product; index: number }) {
  const { language, favourites, toggle, t } = usePreferences();
  const active = favourites.includes(product.id);
  return (
    <div className={styles.media}>
      <span className={styles.index}>
        {String(index + 1).padStart(2, '0')} / {product.code}
      </span>
      <button
        className={styles.favourite}
        type="button"
        aria-pressed={active}
        aria-label={`${t('Save', 'Сохранить')} ${product.name[language]}`}
        onClick={() => toggle(product.id)}
      >
        <Icon name="heart" />
      </button>
      <Link
        to={`/products/${product.id}`}
        aria-label={`${t('View', 'Открыть')} ${product.name[language]}`}
      >
        <img
          src={product.image}
          alt={product.name[language]}
          loading="lazy"
          width="480"
          height="360"
        />
      </Link>
      <span className={styles.mediaCaption}>
        {product.stock > 0
          ? t('ENGINEERED FOR EVOLUTION', 'СОЗДАНО ДЛЯ ЭВОЛЮЦИИ')
          : t('OUT OF STOCK', 'НЕТ В НАЛИЧИИ')}
      </span>
    </div>
  );
}

export const ProductCard = memo(function ProductCard({
  product,
  index,
}: {
  product: Product;
  index: number;
}) {
  const { language, currency, t } = usePreferences();
  return (
    <article className={styles.card} aria-label={product.name[language]}>
      <ProductMedia product={product} index={index} />
      <div className={styles.cardInfo}>
        <div className={styles.meta}>
          <span>{product.category[language]}</span>
          <span>★ {product.rating.toFixed(1)}</span>
        </div>
        <Link to={`/products/${product.id}`}>
          <h3>{product.name[language]}</h3>
        </Link>
        <p>{product.description[language]}</p>
        <div className={styles.price}>
          <strong>{money(product.prices[currency], currency, language)}</strong>
          <span>
            {t('IN STOCK', 'В НАЛИЧИИ')} / {product.stock}
          </span>
        </div>
        <Quantity product={product} />
      </div>
    </article>
  );
});

export function CatalogFeedback() {
  const status = useCatalog((state) => state.status);
  const load = useCatalog((state) => state.load);
  const { t } = usePreferences();
  if (status === 'ready') return null;
  return (
    <section className={styles.feedback} aria-label={t('Catalogue status', 'Состояние каталога')}>
      {status === 'error' ? (
        <>
          <h2>{t('Connection interrupted.', 'Связь прервана.')}</h2>
          <p role="alert">
            {t(
              'We could not load the collection. Your saved cart is safe.',
              'Не удалось загрузить каталог. Ваша корзина сохранена.',
            )}
          </p>
        </>
      ) : (
        <output>{t('Loading components…', 'Загрузка компонентов…')}</output>
      )}
      <button
        type="button"
        disabled={status === 'loading' || status === 'idle'}
        onClick={() => {
          void load();
        }}
      >
        {status === 'loading' ? t('Loading…', 'Загрузка…') : 'Retry'}
      </button>
      {(status === 'loading' || status === 'idle') && (
        <div className={styles.grid} aria-hidden="true">
          {[0, 1, 2].map((id) => (
            <div key={id} className={styles.skeleton} />
          ))}
        </div>
      )}
    </section>
  );
}

export function Catalog({ saved = false }: { saved?: boolean }) {
  const products = useCatalog((state) => state.products);
  const status = useCatalog((state) => state.status);
  const { t, favourites } = usePreferences();
  const visible = saved ? products.filter((product) => favourites.includes(product.id)) : products;
  return (
    <>
      <CatalogFeedback />
      {status === 'ready' &&
        (visible.length > 0 ? (
          <div className={styles.grid}>
            {visible.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className={styles.feedback}>
            <h2>
              {saved
                ? t('Room for possibility.', 'Место для новых идей.')
                : t('A new collection is coming.', 'Новая коллекция уже скоро.')}
            </h2>
            <p>
              {saved
                ? t(
                    'Save components with the heart icon to find them here.',
                    'Сохраняйте компоненты значком сердца — они появятся здесь.',
                  )
                : t('No components are currently listed.', 'В каталоге пока нет компонентов.')}
            </p>
            {saved && (
              <Link className="primary" to="/">
                {t('Explore collection', 'Смотреть каталог')} ↗
              </Link>
            )}
          </div>
        ))}
    </>
  );
}

export function ProductDetails() {
  const { id } = useParams();
  const product = useCatalog((state) => state.products.find((entry) => entry.id === id));
  const status = useCatalog((state) => state.status);
  const { t, language } = usePreferences();
  if (status !== 'ready') return <CatalogFeedback />;
  if (!product) return <NotFound />;
  return (
    <section className={styles.details}>
      <Link to="/" className={styles.back}>
        ← {t('Collection', 'Каталог')}
      </Link>
      <div className={styles.detailGrid}>
        <div>
          <img className={styles.detailImage} src={product.image} alt={product.name[language]} />
        </div>
        <div className={styles.detailText}>
          <p className="eyebrow">
            {t('PRECISION BIOCOMPONENT', 'ТОЧНЫЙ БИОКОМПОНЕНТ')} / {product.code}
          </p>
          <h1>{product.name[language]}</h1>
          <p>{product.description[language]}</p>
          <p>
            {t(
              'Individually calibrated. Built for seamless integration and a longer life in motion.',
              'Индивидуальная калибровка. Создано для точной интеграции и долгой жизни в движении.',
            )}
          </p>
          <ProductCard product={product} index={0} />
        </div>
      </div>
    </section>
  );
}

export function NotFound() {
  const { t } = usePreferences();
  return (
    <section className={styles.feedback}>
      <p className="eyebrow">404 / SIGNAL NOT FOUND</p>
      <h1>{t('Beyond the blueprint.', 'За пределами чертежа.')}</h1>
      <p>
        {t('This component or page could not be found.', 'Этот компонент или страница не найдены.')}
      </p>
      <Link className="primary" to="/">
        {t('Back to collection', 'Вернуться в каталог')} ↗
      </Link>
    </section>
  );
}
