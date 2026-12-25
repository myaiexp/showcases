// Wraps a stage-based example as a Mount, in the gallery page or in an iframe of its own
import type { Mount, MountContext } from '@/types.ts';
import { frameLoaded, importInFrame } from './frame.ts';
import stagePage from './frame.html?url';

type Release = () => void;

export interface FrameSettings {
  /** The package's name, for errors logged by an iframe outside an example. */
  name: string;
  /** The iframe's title, for screen readers. */
  title: string;
  /** Full-view height in px until the stage has measured itself. */
  height: number;
  /** The iframe's page, which holds a #stage element (default ./frame.html). */
  page?: string;
}

/** What the gallery page leaves on an example iframe's window before importing the module. */
export interface ExampleFrame {
  el: HTMLElement;
  ctx: MountContext;
  start(mounted: Promise<Release>): void;
}

declare global {
  interface Window {
    __exampleFrame?: ExampleFrame;
  }
}

/** Card height, and the least the full view shrinks to. */
const MIN_HEIGHT = 200;

/**
 * In the gallery page, returns a Mount that builds the iframe described by `frame`, or that
 * calls `mountHere` in the page when `frame` is null. Inside the iframe the same module runs
 * again, finds the host's object and mounts there, against that window's own library.
 */
export function framedExample(
  moduleUrl: string,
  mountHere: (el: HTMLElement, ctx: MountContext) => Promise<Release>,
  frame: FrameSettings | null,
): Mount {
  const host = window.__exampleFrame;
  if (host) {
    host.start(mountHere(host.el, host.ctx));
    return () => () => {};
  }
  return frame ? (el, ctx) => mountFrame(el, ctx, moduleUrl, frame) : mountHere;
}

/**
 * The page's stylesheet links, for the iframe. A built example's CSS (the library's, the
 * controls, its style.css) is linked into the page by the import that loaded it, and the
 * iframe's native import() links nothing. Inline <style> elements stay behind: libraries write
 * theme rules into them that would clash with the iframe's own. In `pnpm dev` the iframe
 * injects its CSS itself, so links are all.
 */
function copyStylesheets(doc: Document): void {
  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    const copy = doc.createElement('link');
    copy.rel = 'stylesheet';
    copy.href = link.href;
    doc.head.append(copy);
  }
}

/** Mirrors the iframe's errors into the page's console, where the gallery and /dev/cards look. */
function forwardErrors(win: Window, label: string): void {
  const own = (win as unknown as { console: Console }).console;
  const original = own.error.bind(own);
  own.error = (...args: unknown[]) => {
    original(...args);
    console.error(`[${label}]`, ...args);
  };
  win.addEventListener('error', (e) => console.error(`[${label}] uncaught`, e.error ?? e.message));
  win.addEventListener('unhandledrejection', (e) => console.error(`[${label}] unhandled rejection`, e.reason));
}

async function mountFrame(el: HTMLElement, ctx: MountContext, moduleUrl: string, frame: FrameSettings): Promise<Release> {
  const { preview, signal } = ctx;
  const iframe = document.createElement('iframe');
  iframe.title = frame.title;
  iframe.src = frame.page ?? stagePage;
  iframe.style.cssText = `display:block;border:0;width:100%;height:${preview ? MIN_HEIGHT : frame.height}px;background:transparent;color-scheme:dark`;
  el.append(iframe);

  let inner: Release | null = null;
  let resize: ResizeObserver | null = null;
  let done = false;
  const teardown = (): void => {
    if (done) return;
    done = true;
    resize?.disconnect();
    try {
      inner?.();
    } catch (err) {
      console.error(`${frame.name}: framed cleanup failed`, err);
    }
    // Removing the iframe ends its window: timers, workers and that copy of the library.
    iframe.remove();
  };

  try {
    const { win, doc } = await frameLoaded(iframe, signal);
    const stageEl = doc.getElementById('stage');
    if (!stageEl) throw new Error('the example iframe has no stage');
    const example = el.dataset['example'];
    forwardErrors(win, example ?? frame.name);
    copyStylesheets(doc);
    // The example's style.css is scoped to [data-example='<pkg>/<slug>'], so the iframe's
    // stage carries the same attribute.
    if (example) stageEl.dataset['example'] = example;
    if (!preview) {
      resize = new (win as unknown as { ResizeObserver: typeof ResizeObserver }).ResizeObserver(() => {
        iframe.style.height = `${Math.max(MIN_HEIGHT, stageEl.scrollHeight)}px`;
      });
      resize.observe(stageEl);
    }
    inner = await importInFrame<Release>(win, moduleUrl, signal, (start) => {
      win.__exampleFrame = { el: stageEl, ctx: { preview, signal }, start };
    });
  } catch (err) {
    teardown();
    throw err;
  }
  signal.addEventListener('abort', teardown, { once: true });
  return teardown;
}
