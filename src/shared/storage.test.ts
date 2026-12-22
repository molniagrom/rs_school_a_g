const fail = () => {
  throw new Error('Denied');
};
import { safeStorage, browserStorage } from './storage';
import { memoryStorage } from '../test/fixtures';

describe('safe storage boundary', () => {
  it('reads missing values and round-trips a valid envelope', () => {
    const source = memoryStorage();
    const report = vi.fn();
    const storage = safeStorage(source, (data) => ({ state: data, repaired: false }), report);
    expect(storage.getItem('key')).toBeNull();
    storage.setItem('key', { state: { ok: true }, version: 1 });
    expect(storage.getItem('key')).toEqual({ state: { ok: true }, version: 1 });
    storage.removeItem?.('key');
    expect(source.getItem('key')).toBeNull();
    expect(report).not.toHaveBeenCalled();
  });
  it('reports a blocked storage API once without throwing or recursive calls', () => {
    const report = vi.fn();
    const storage = safeStorage(
      { getItem: fail, setItem: fail, removeItem: fail },
      (data) => ({ state: data, repaired: false }),
      report,
    );
    expect(storage.getItem('x')).toBeNull();
    storage.setItem('x', { state: null, version: 1 });
    storage.removeItem?.('x');
    expect(report).toHaveBeenCalledOnce();
  });
  it('reports partial repairs and writes only the repaired state', () => {
    const source = memoryStorage({ key: JSON.stringify({ version: 1, state: 'bad' }) });
    const report = vi.fn();
    const storage = safeStorage(source, () => ({ state: {}, repaired: true }), report);
    expect(storage.getItem('key')).toEqual({ state: {}, version: 1 });
    expect(report).toHaveBeenCalledOnce();
  });
  it('uses browser localStorage through a lazy wrapper', () => {
    const storage = browserStorage();
    storage.setItem('test', 'value');
    expect(storage.getItem('test')).toBe('value');
    storage.removeItem('test');
    expect(storage.getItem('test')).toBeNull();
  });
});
