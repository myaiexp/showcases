// @vitest-environment happy-dom
// Card check page: errors are filed under the card that was running, others under the page
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CardErrors } from './card-errors.ts';

let uninstall = (): void => {};
afterEach(() => uninstall());

describe('CardErrors', () => {
  it('files console.error under the card that is mounting, and the rest under the page', async () => {
    const errors = new CardErrors();
    const original = vi.fn();
    window.console.error = original;
    uninstall = errors.install(window);

    console.error('before');
    await errors.during('a', async () => {
      await Promise.resolve();
      console.error('mount failed', new Error('boom'));
    });
    errors.duringSync('b', () => console.error('cleanup failed'));
    console.error('after');

    expect(errors.of('a')).toEqual(['mount failed boom']);
    expect(errors.of('b')).toEqual(['cleanup failed']);
    expect(errors.of('c')).toEqual([]);
    expect(errors.page).toEqual(['before', 'after']);
    // The real console still gets every call.
    expect(original).toHaveBeenCalledTimes(4);
  });

  it('records error events and unhandled rejections', () => {
    const errors = new CardErrors();
    uninstall = errors.install(window);
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('thrown in a timer') }));
    const rejection = new Event('unhandledrejection') as PromiseRejectionEvent;
    Object.defineProperty(rejection, 'reason', { value: 'no reason' });
    window.dispatchEvent(rejection);
    expect(errors.page).toEqual(['error event: thrown in a timer', 'unhandled rejection: no reason']);
  });

  it('keeps console.warn calls apart from errors, filed the same way', async () => {
    const errors = new CardErrors();
    const original = vi.fn();
    window.console.warn = original;
    uninstall = errors.install(window);
    console.warn('page-level');
    await errors.during('a', async () => {
      await Promise.resolve();
      console.warn('deprecated option', { key: 'x' });
    });
    expect(errors.warningsOf('a')).toEqual(['deprecated option {"key":"x"}']);
    expect(errors.of('a')).toEqual([]);
    expect(errors.pageWarnings).toEqual(['page-level']);
    expect(errors.page).toEqual([]);
    expect(original).toHaveBeenCalledTimes(2);
  });

  it('uninstall restores console.error and console.warn and stops listening', () => {
    const errors = new CardErrors();
    const original = vi.fn();
    const originalWarn = vi.fn();
    window.console.error = original;
    window.console.warn = originalWarn;
    errors.install(window)();
    expect(window.console.error).toBe(original);
    expect(window.console.warn).toBe(originalWarn);
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('late') }));
    expect(errors.page).toEqual([]);
  });
});
