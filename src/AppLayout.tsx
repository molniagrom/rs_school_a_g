import { NavLink, Outlet } from 'react-router';
import styles from './AppLayout.module.css';

export function AppLayout() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <nav className={styles.navigation} aria-label="Main navigation">
          <NavLink to="/characters?page=1">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
