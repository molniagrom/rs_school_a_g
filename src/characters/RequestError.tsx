import styles from './CatalogControls.module.css';

export function RequestError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className={styles.requestError}>
      <p role="alert">{message}</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
