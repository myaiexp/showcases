// Gallery side of the frame: builds the iframe, imports the example, tears it down
import type { MountContext } from '@/types.ts';
import { controlBar } from './controls.ts';
import type { FrameEntry, FrameOptions, Stage } from './frame.ts';
import frameUrl from './frame.html?url';
import './stage.css';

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

export async function mountFrame(el: HTMLElement, ctx: MountContext, moduleUrl: string, opts: FrameOptions): Promise<() => void> {
  const { preview, signal } = ctx;
  const bar = preview ? null : controlBar(el);
  const view = document.createElement('div');
  view.className = preview ? 'mjs-view mjs-card' : 'mjs-view';
  if (!preview) view.style.height = `${opts.height ?? 460}px`;
  const iframe = document.createElement('iframe');
  iframe.title = 'melonJS example';
  iframe.src = frameUrl;
  const captionEl = document.createElement('div');
  captionEl.className = 'mjs-caption';
  view.append(iframe, captionEl);
  el.append(view);

  let readoutEl: HTMLPreElement | null = null;
  let entry: FrameEntry | null = null;
  let failed = false;
  let done = false;
  const owned: (() => void)[] = [];

  const stopApps = (): void => {
    try {
      entry?.stopApps();
    } catch (err) {
      console.error('melonjs stage: destroying the app failed', err);
    }
  };

  const teardown = (): void => {
    if (done) return;
    done = true;
    for (const fn of owned.splice(0).reverse()) {
      try {
        fn();
      } catch (err) {
        console.error('melonjs stage: a teardown failed', err);
      }
    }
    // Lose the context before destroy() takes the canvas out of the document, so the
    // GPU memory goes now rather than whenever the iframe's document is collected.
    const canvas = iframe.contentDocument?.querySelector<HTMLCanvasElement>('#screen canvas');
    if (canvas && canvas.width > 0) {
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
    }
    stopApps();
    iframe.remove();
    view.remove();
    bar?.remove();
    readoutEl?.remove();
  };

  /** An error after start: destroy the app, so a per-frame throw cannot flood the console. */
  const fail = (err: unknown): void => {
    if (failed || done) return;
    failed = true;
    stopApps();
    const box = document.createElement('div');
    box.className = 'mjs-error';
    box.textContent = `melonJS stopped: ${err instanceof Error ? err.message : String(err)}`;
    view.append(box);
    console.error('melonjs example failed', err);
  };

  try {
    await race(new Promise<void>((resolve) => iframe.addEventListener('load', () => resolve(), { once: true })), signal);
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    if (!win || !doc) throw new Error('the example iframe has no document');
    win.addEventListener('error', (e) => fail(e.error ?? e.message));
    win.addEventListener('unhandledrejection', (e) => fail(e.reason));

    const started = new Promise<FrameEntry>((resolve, reject) => {
      win.__melonHost = { start: resolve };
      const script = doc.createElement('script');
      script.type = 'module';
      script.textContent = `import(${JSON.stringify(moduleUrl)}).catch((e) => { window.__melonImportError = e; dispatchEvent(new Event('melon-import-error')); });`;
      win.addEventListener('melon-import-error', () => reject((win as unknown as { __melonImportError: unknown }).__melonImportError), { once: true });
      doc.head.append(script);
    });
    entry = await race(started, signal);

    const stage: Stage = {
      preview,
      settings: entry.settings,
      bar,
      readout() {
        if (preview) return null;
        if (!readoutEl) {
          readoutEl = document.createElement('pre');
          readoutEl.className = 'mjs-readout';
          view.after(readoutEl);
        }
        return readoutEl;
      },
      caption(text) {
        captionEl.textContent = text;
      },
      onDispose: (fn) => owned.push(fn),
    };
    await race(Promise.resolve(entry.run(stage)), signal);
  } catch (err) {
    teardown();
    throw err;
  }
  signal.addEventListener('abort', teardown, { once: true });
  return teardown;
}
