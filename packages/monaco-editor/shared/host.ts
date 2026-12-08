// Gallery side of a framed example: the iframe, the example's import, teardown
import type { MountContext } from '@/types.ts';
import type { ExampleOptions } from './example.ts';
import frameUrl from './frame.html?url';

function aborted(): DOMException {
  return new DOMException('unmounted', 'AbortError');
}

/** Waits for p, or rejects as soon as the signal aborts. */
function race<T>(p: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(aborted());
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => reject(aborted());
    signal.addEventListener('abort', onAbort, { once: true });
    p.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}

/**
 * The page's stylesheet links, for the iframe. A built example's CSS (Monaco's own, the
 * controls, its style.css) is linked into the page by the import that loaded it, and the
 * iframe's native import() links nothing. Inline <style> elements stay behind: Monaco
 * writes its theme and decoration rules into them, with class names that would clash with
 * the iframe's own. In `pnpm dev` the iframe injects its CSS itself, so links are all.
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

export async function mountFrame(el: HTMLElement, ctx: MountContext, moduleUrl: string, options: ExampleOptions): Promise<() => void> {
  const { preview, signal } = ctx;
  const iframe = document.createElement('iframe');
  iframe.title = 'Monaco example';
  iframe.src = frameUrl;
  iframe.style.cssText = `display:block;border:0;width:100%;height:${preview ? 200 : 420}px;background:transparent;color-scheme:dark`;
  el.append(iframe);

  let inner: (() => void) | null = null;
  let resize: ResizeObserver | null = null;
  let done = false;
  const teardown = (): void => {
    if (done) return;
    done = true;
    resize?.disconnect();
    try {
      inner?.();
    } catch (err) {
      console.error('monaco-editor: framed cleanup failed', err);
    }
    // Removing the iframe ends its window: timers, workers and that copy of Monaco.
    iframe.remove();
  };

  try {
    await race(new Promise<void>((resolve) => iframe.addEventListener('load', () => resolve(), { once: true })), signal);
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    const stageEl = doc?.getElementById('stage');
    if (!win || !doc || !stageEl) throw new Error('the example iframe has no document');
    const label = el.dataset['example'] ?? 'monaco-editor';
    forwardErrors(win, label);
    copyStylesheets(doc);
    // The example's style.css is scoped to [data-example='<pkg>/<slug>'], so the iframe's
    // stage carries the same attribute.
    if (el.dataset['example']) stageEl.dataset['example'] = el.dataset['example'];
    stageEl.style.width = `${el.clientWidth || (preview ? 280 : 860)}px`;
    if (!preview) {
      const fit = (): void => {
        iframe.style.height = `${Math.max(200, stageEl.scrollHeight)}px`;
      };
      resize = new (win as unknown as { ResizeObserver: typeof ResizeObserver }).ResizeObserver(fit);
      resize.observe(stageEl);
    }

    const started = new Promise<() => void>((resolve, reject) => {
      win.__monacoHost = {
        el: stageEl,
        ctx: { preview, signal },
        options,
        start: (mounted) => mounted.then(resolve, reject),
      };
      const script = doc.createElement('script');
      script.type = 'module';
      script.textContent = `import(${JSON.stringify(moduleUrl)}).catch((e) => { window.__monacoImportError = e; dispatchEvent(new Event('monaco-import-error')); });`;
      win.addEventListener(
        'monaco-import-error',
        () => reject((win as unknown as { __monacoImportError: unknown }).__monacoImportError),
        { once: true },
      );
      doc.head.append(script);
    });
    inner = await race(started, signal);
  } catch (err) {
    teardown();
    throw err;
  }
  signal.addEventListener('abort', teardown, { once: true });
  return teardown;
}
