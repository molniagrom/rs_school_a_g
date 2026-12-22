import { useLayoutEffect, useId, useRef, type ReactNode } from 'react';
import styles from './Dialog.module.css';
export function Dialog({
  title,
  close,
  children,
  drawer = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`${styles.dialog} ${drawer ? styles.drawer : ''}`}
      onCancel={close}
    >
      <div className={styles.heading}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" aria-label="Close / Закрыть" onClick={close}>
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
