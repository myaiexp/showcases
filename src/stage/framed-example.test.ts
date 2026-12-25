// @vitest-environment happy-dom
// The shared iframe host: handshake, aborts, failed imports, error forwarding, sizing and teardown
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { frameEvent, lastFrame, useFakeFrames } from '../../test/fake-frames.ts';
import type { MountContext } from '../types.ts';
import { framedExample, type FrameSettings } from './framed-example.ts';
import { race } from './frame.ts';

useFakeFrames();

const settings: FrameSettings = { name: 'lib', title: 'Lib example', height: 480 };
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(0);
let errors: ReturnType<typeof vi.spyOn>;
let fit: (() => void) | null;
let observed: Element[];

beforeEach(() => {
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  fit = null;
  observed = [];
});

/** Starts a framed mount; load() loads the iframe's page, with a #stage in it. */
function start(preview = false) {
  const el = document.createElement('div');
  el.dataset['example'] = 'lib/one';
  document.body.append(el);
  const abort = new AbortController();
  const mountHere = vi.fn(async () => () => {});
  const mounted = framedExample('https://gallery.test/main.ts', mountHere, settings)(
    el,
    { preview, signal: abort.signal } as MountContext,
  ) as Promise<() => void>;
  mounted.catch(() => {});
  const win = lastFrame();
  const frame = el.firstElementChild as HTMLElement;
  const load = async (page = '<div id="stage"></div>'): Promise<void> => {
    win.document.body.innerHTML = page;
    Object.assign(win, {
      ResizeObserver: class {
        constructor(fn: () => void) {
          fit = fn;
        }
        observe(target: Element): void {
          observed.push(target);
        }
        disconnect(): void {
          fit = null;
        }
      },
    });
    frame.dispatchEvent(new Event('load'));
    await settle();
  };
  return { el, abort, mounted, mountHere, win, frame, load };
}

describe('in the gallery page', () => {
  it('imports the module in the iframe and mounts once it has handed itself over', async () => {
    const m = start();
    await m.load();
    expect(m.mountHere).not.toHaveBeenCalled();
    expect(m.win.document.head.querySelector('script')?.textContent).toContain('import("https://gallery.test/main.ts")');
    const inner = vi.fn();
    const host = m.win.__exampleFrame!;
    expect(host.el.id).toBe('stage');
    expect(host.el.dataset['example']).toBe('lib/one');
    host.start(Promise.resolve(inner));
    const cleanup = await m.mounted;
    cleanup();
    cleanup();
    expect(inner).toHaveBeenCalledOnce();
    expect(m.el.childElementCount).toBe(0);
    expect(fit).toBeNull();
  });

  it("copies the page's stylesheet links into the iframe", async () => {
    // happy-dom fetches no stylesheets here; without this it logs that as an error.
    (window as unknown as { happyDOM: { settings: { handleDisabledFileLoadingAsSuccess: boolean } } }).happyDOM.settings.handleDisabledFileLoadingAsSuccess = true;
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://gallery.test/a.css' });
    document.head.append(link);
    const m = start();
    await m.load();
    link.remove();
    expect(m.win.document.head.querySelector('link')?.getAttribute('href')).toBe('https://gallery.test/a.css');
  });

  it("follows the stage's height in the full view, and stays 200px in a card", async () => {
    const full = start();
    expect(full.frame.style.height).toBe('480px');
    await full.load();
    const stage = full.win.document.getElementById('stage')!;
    expect(observed).toEqual([stage]);
    Object.defineProperty(stage, 'scrollHeight', { value: 612 });
    fit!();
    expect(full.frame.style.height).toBe('612px');

    const card = start(true);
    expect(card.frame.style.height).toBe('200px');
    await card.load();
    expect(observed).toHaveLength(1);
  });

  it("repeats the iframe's errors in the page's console, named after the example", async () => {
    const m = start();
    await m.load();
    (m.win as unknown as { console: Console }).console.error('bad option');
    expect(errors).toHaveBeenCalledWith('[lib/one]', 'bad option');
    m.win.dispatchEvent(Object.assign(frameEvent(m.win, 'error'), { error: 'boom' }));
    expect(errors).toHaveBeenCalledWith('[lib/one] uncaught', 'boom');
  });

  it("rejects with the module's own error, leaving nothing behind", async () => {
    const m = start();
    await m.load();
    const err = new Error('main.ts does not parse');
    m.win.__importFailed!(err);
    await expect(m.mounted).rejects.toBe(err);
    expect(m.el.childElementCount).toBe(0);
  });

  it('rejects a page without a stage, leaving nothing behind', async () => {
    const m = start();
    await m.load('');
    await expect(m.mounted).rejects.toThrow('no stage');
    expect(m.el.childElementCount).toBe(0);
  });

  it.each(['before the page loads', 'before the handshake', 'during the mount'])('aborted %s: AbortError, nothing left', async (when) => {
    const m = start();
    if (when !== 'before the page loads') await m.load();
    if (when === 'during the mount') m.win.__exampleFrame!.start(new Promise(() => {}));
    m.abort.abort();
    await expect(m.mounted).rejects.toMatchObject({ name: 'AbortError' });
    expect(m.el.childElementCount).toBe(0);
  });

  it('tears down when the signal aborts after mounting', async () => {
    const m = start();
    await m.load();
    m.win.__exampleFrame!.start(Promise.resolve(() => {}));
    await m.mounted;
    m.abort.abort();
    expect(m.el.childElementCount).toBe(0);
  });
});

it('without frame settings, mounts in the page itself', async () => {
  const cleanup = (): void => {};
  const mountHere = vi.fn(async () => cleanup);
  const el = document.createElement('div');
  const ctx = { preview: true, signal: new AbortController().signal } as MountContext;
  await expect(framedExample('https://gallery.test/main.ts', mountHere, null)(el, ctx)).resolves.toBe(cleanup);
  expect(mountHere).toHaveBeenCalledWith(el, ctx);
});

it('inside the iframe, mounts on the stage the host left and hands the result over', () => {
  const host = { el: document.createElement('div'), ctx: { preview: false } as MountContext, start: vi.fn() };
  window.__exampleFrame = host;
  try {
    const result = Promise.resolve(() => {});
    const mountHere = vi.fn(() => result);
    framedExample('https://gallery.test/main.ts', mountHere, settings);
    expect(mountHere).toHaveBeenCalledWith(host.el, host.ctx);
    expect(host.start).toHaveBeenCalledWith(result);
  } finally {
    delete window.__exampleFrame;
  }
});

it('race() on an aborted signal rejects at once and never leaves the promise it dropped unhandled', async () => {
  const unhandled = vi.fn();
  process.on('unhandledRejection', unhandled);
  try {
    await expect(race(Promise.reject(new Error('late')), AbortSignal.abort())).rejects.toMatchObject({ name: 'AbortError' });
    vi.useRealTimers();
    await new Promise((r) => setTimeout(r, 5));
    expect(unhandled).not.toHaveBeenCalled();
  } finally {
    process.off('unhandledRejection', unhandled);
  }
});
