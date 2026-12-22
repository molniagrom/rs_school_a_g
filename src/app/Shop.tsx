import { Header } from './Header';
import { Home } from './Home';
import { About } from './About';
import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { RuntimeProvider, useCart, useCatalog, usePreferences, type Runtime } from './Runtime';
import { ThemeProvider } from '../modules/theme/Theme';
import { Catalog, CatalogFeedback, NotFound, ProductDetails } from '../modules/catalog/Catalog';
import { Cart } from '../modules/cart/Cart';
import { selectCount, selectTotal } from '../modules/cart/store';
import { Icon } from '../shared/Icon';
import { money } from '../shared/format';
import styles from './App.module.css';
import './global.css';

function GlobalSummary() {
  const items = useCart((state) => state.items);
  const count = useCart(selectCount);
  const products = useCatalog((state) => state.products);
  const status = useCatalog((state) => state.status);
  const { t, currency, language } = usePreferences();
  if (count === 0) return null;
  return (
    <Link to="/cart" className={styles.summary} aria-label={t('Cart summary', 'Сводка корзины')}>
      <span>
        <Icon name="bag" /> {count} {t('components', 'компонентов')}
      </span>
      <span>
        {status === 'ready'
          ? money(selectTotal({ items }, products, currency), currency, language)
          : '—'}{' '}
        ↗
      </span>
    </Link>
  );
}

function Shell() {
  const { t } = usePreferences();
  const load = useCatalog((state) => state.load);
  const products = useCatalog((state) => state.products);
  const status = useCatalog((state) => state.status);
  const reconcile = useCart((state) => state.reconcile);
  const reconcileFavourites = usePreferences().reconcile;
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (status === 'ready') reconcile(products);
  }, [status, products, reconcile]);
  useEffect(() => {
    if (status === 'ready') reconcileFavourites(products.map((product) => product.id));
  }, [status, products, reconcileFavourites]);
  return (
    <>
      <a href="#main" className="skip-link">
        {t('Skip to content', 'К содержимому')}
      </a>
      <div className={styles.topline}>
        <span>
          {t(
            'INDEPENDENT ANDROID COMPONENT ATELIER',
            'НЕЗАВИСИМОЕ АТЕЛЬЕ КОМПОНЕНТОВ ДЛЯ АНДРОИДОВ',
          )}
        </span>
        <span>42°19′53.0″N 83°02′45.0″W</span>
      </div>
      <Header />
      <Notification />
      <Pages />
      <Footer />
      <GlobalSummary />
    </>
  );
}

export function App({ runtime }: { runtime?: Runtime }) {
  return (
    <RuntimeProvider runtime={runtime}>
      <ThemeProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </ThemeProvider>
    </RuntimeProvider>
  );
}

function Footer() {
  const { t } = usePreferences();
  return (
    <footer className={styles.footer}>
      <Link className={styles.footerBrand} to="/">
        ANDROID
        <br />
        BIOCOMPONENTS<span>PRECISION. PURPOSE. POSSIBILITY.</span>
      </Link>
      <p>
        {t('An independent vision of the future.', 'Независимый взгляд в будущее.')}
        <br />
        {t(
          'Demonstration store. No orders or payments.',
          'Демонстрационный магазин. Без заказов и оплаты.',
        )}
      </p>
      <div>
        <Link to="/about">{t('About the atelier', 'Об ателье')}</Link>
        <Link to="/cart">{t('Your selection', 'Ваша подборка')} ↗</Link>
        <span>© 2038 ANDROID BIOCOMPONENTS</span>
      </div>
    </footer>
  );
}
function Pages() {
  const { t, language } = usePreferences();
  return (
    <main id="main" lang={language} className={styles.main}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route
          path="/cart"
          element={
            <section className={styles.cartPage}>
              <p className="eyebrow">{t('YOUR NEXT EVOLUTION', 'ВАША СЛЕДУЮЩАЯ ЭВОЛЮЦИЯ')}</p>
              <h1>{t('Your selection.', 'Ваша подборка.')}</h1>
              <CatalogFeedback />
              <Cart />
            </section>
          }
        />
        <Route
          path="/favourites"
          element={
            <section className={styles.collection}>
              <div className={styles.sectionHeading}>
                <h1>{t('Saved possibilities.', 'Сохранённые возможности.')}</h1>
              </div>
              <Catalog saved />
            </section>
          }
        />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
  );
}

function Notification() {
  const { t } = usePreferences();
  const notice = useCart((state) => state.notice);
  const dismiss = useCart((state) => state.dismiss);
  if (!notice) return null;
  return (
    <output className={styles.notice}>
      <span>
        {notice === 'unavailable'
          ? t(
              'Browser storage is unavailable. Changes may not survive a reload.',
              'Хранилище браузера недоступно. Изменения могут не сохраниться после перезагрузки.',
            )
          : notice === 'adjusted'
            ? t(
                'Your saved selection was updated to match available stock.',
                'Сохранённая подборка обновлена с учётом доступных остатков.',
              )
            : t(
                'Some saved cart data could not be restored. Valid components were kept.',
                'Часть данных корзины не удалось восстановить. Корректные позиции сохранены.',
              )}
      </span>
      <button
        type="button"
        aria-label={t('Dismiss notification', 'Закрыть уведомление')}
        onClick={dismiss}
      >
        ×
      </button>
    </output>
  );
}
