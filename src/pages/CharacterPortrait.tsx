import { useState } from 'react';
import styles from './Pages.module.css';

export function CharacterPortrait({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <p>
        <output>Character photo is unavailable.</output>
      </p>
    );
  return (
    <img
      className={styles.portrait}
      src={src}
      alt={name}
      width="300"
      height="300"
      onError={() => setFailed(true)}
    />
  );
}
