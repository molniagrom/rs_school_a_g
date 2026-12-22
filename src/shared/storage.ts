import { z } from 'zod';
import type { PersistStorage, StorageValue } from 'zustand/middleware';

export type BrowserStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export function browserStorage(): BrowserStorage {
  return {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
    removeItem: (key) => window.localStorage.removeItem(key),
  };
}

const envelope = z.object({ version: z.literal(1), state: z.unknown() });
export type StorageIssue = 'recovered' | 'unavailable';
function reportOnce(report: (issue: StorageIssue) => void) {
  const reported = new Set<StorageIssue>();
  return (issue: StorageIssue) => {
    if (reported.has(issue)) return;
    reported.add(issue);
    report(issue);
  };
}
export function safeStorage<T>(
  source: BrowserStorage,
  recover: (data: unknown) => { state: T; repaired: boolean },
  report: (issue: StorageIssue) => void,
): PersistStorage<T> {
  const warn = reportOnce(report);
  return {
    getItem: (key): StorageValue<T> | null => {
      let raw: string | null;
      try {
        raw = source.getItem(key);
      } catch {
        warn('unavailable');
        return null;
      }
      try {
        if (raw === null) return null;
        const parsed: unknown = JSON.parse(raw);
        const result = envelope.safeParse(parsed);
        if (!result.success) {
          warn('recovered');
          return null;
        }
        const recovered = recover(result.data.state);
        if (recovered.repaired) warn('recovered');
        return { version: 1, state: recovered.state };
      } catch {
        warn('recovered');
        return null;
      }
    },
    setItem: (key, value) => {
      try {
        source.setItem(key, JSON.stringify(value));
      } catch {
        warn('unavailable');
      }
    },
    removeItem: (key) => {
      try {
        source.removeItem(key);
      } catch {
        warn('unavailable');
      }
    },
  };
}
