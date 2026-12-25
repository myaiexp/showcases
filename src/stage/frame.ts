// An example in an iframe of its own: waiting for the page, importing the module there, abortable waits
//
// For a library that keeps state once per window. The gallery page builds the iframe and leaves
// a host object on its window; the example's module, imported again inside, finds that object and
// hands itself over. src/stage/framed-example.ts does all of it for a stage-based gallery; one
// with its own page and lifecycle (melonJS, Zephyr3D, A-Frame, raylib) uses these parts.

declare global {
  interface Window {
    /** Set on an example iframe's window: takes the error of a module that did not import. */
    __importFailed?: (err: unknown) => void;
  }
}

function aborted(): DOMException {
  return new DOMException('unmounted', 'AbortError');
}

/** Waits for p, or rejects as soon as the signal aborts. */
export function race<T>(p: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => reject(aborted());
    if (signal.aborted) onAbort();
    else signal.addEventListener('abort', onAbort, { once: true });
    // Attached even when already aborted: a rejection of the dropped promise is then handled.
    p.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}

/** Resolves with the iframe's window and document once its page has loaded. Call it as the iframe is attached. */
export async function frameLoaded(iframe: HTMLIFrameElement, signal: AbortSignal): Promise<{ win: Window; doc: Document }> {
  await race(new Promise<void>((resolve) => iframe.addEventListener('load', () => resolve(), { once: true })), signal);
  const win = iframe.contentWindow;
  const doc = iframe.contentDocument;
  if (!win || !doc) throw new Error('the example iframe has no document');
  return { win, doc };
}

/**
 * Imports `moduleUrl` inside the iframe and resolves with what the module hands to `start`.
 * `arm` puts the host object holding `start` on the iframe's window; it runs before the import.
 * Rejects with the module's own error when it does not import.
 */
export function importInFrame<T>(win: Window, moduleUrl: string, signal: AbortSignal, arm: (start: (value: T | Promise<T>) => void) => void): Promise<T> {
  const started = new Promise<T>((resolve, reject) => {
    arm(resolve);
    win.__importFailed = reject;
    const script = win.document.createElement('script');
    script.type = 'module';
    script.textContent = `import(${JSON.stringify(moduleUrl)}).catch((e) => window.__importFailed(e));`;
    win.document.head.append(script);
  });
  return race(started, signal);
}
