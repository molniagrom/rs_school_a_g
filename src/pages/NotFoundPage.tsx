import { Link } from 'react-router';
import styles from './Pages.module.css';

export function NotFoundPage() {
  return (
    <section className={styles.page}>
      <h1 className={styles.title}>404 — Page not found</h1>
      <div className={styles.panel}>
        <p>The requested page does not exist.</p>
        <Link className={styles.action} to="/characters?page=1">
          Return to catalog
        </Link>
      </div>
    </section>
  );
}
