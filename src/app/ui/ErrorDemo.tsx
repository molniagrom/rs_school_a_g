import { useState } from 'react';

export function ErrorDemo({ section }: { section: string }) {
  const [shouldThrow, setShouldThrow] = useState(false);
  if (shouldThrow) throw new Error(`Demonstration render error in ${section}`);
  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Test error in {section}
    </button>
  );
}
