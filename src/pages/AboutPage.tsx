import styles from './Pages.module.css';

export function AboutPage() {
  return (
    <section className={styles.page}>
      <h1 className={styles.title}>About</h1>
      <div className={styles.panel}>
        <p>Author: molniagrom</p>
        <a className={styles.action} href="https://rs.school/courses/reactjs">
          RS School React course
        </a>
      </div>
    </section>
  );
}
