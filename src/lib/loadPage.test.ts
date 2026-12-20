import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPage } from './loadPage';

describe('loadPage', () => {
  beforeEach(() => sessionStorage.clear());

  it('returns the page and clears the reload mark when it loads', async () => {
    sessionStorage.setItem('mcq:reloaded', '1');
    const page = { default: () => null };
    const reload = vi.fn();
    await expect(loadPage(() => Promise.resolve(page), reload)).resolves.toBe(page);
    expect(reload).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('mcq:reloaded')).toBeNull();
  });

  it('reloads once when a page file is missing after a new deploy', async () => {
    const reload = vi.fn();
    const pending = loadPage(() => Promise.reject(new Error('Failed to fetch dynamically imported module')), reload);
    await Promise.resolve();
    await Promise.resolve();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem('mcq:reloaded')).toBe('1');
    void pending;
  });

  it('shows the error instead of reloading again', async () => {
    sessionStorage.setItem('mcq:reloaded', '1');
    const reload = vi.fn();
    await expect(loadPage(() => Promise.reject(new Error('gone')), reload)).rejects.toThrow('gone');
    expect(reload).not.toHaveBeenCalled();
  });
});
