// Card check page: records each card's console errors, error events and rejections

const text = (value: unknown): string => {
  if (value instanceof Error) return value.message;
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};

/**
 * Collects the page's errors and files each under the card that was mounting, settling or
 * cleaning up when it happened; anything else (a card's timer firing while the next one
 * mounts can land on the wrong card, so treat attribution as a hint) goes to `page`.
 */
export class CardErrors {
  readonly page: string[] = [];
  readonly #byCard = new Map<string, string[]>();
  #current: string | null = null;

  /** Patches `win.console.error` and listens for error events; returns an uninstall. */
  install(win: Window & typeof globalThis): () => void {
    const original = win.console.error;
    win.console.error = (...args: unknown[]) => {
      this.record(args.map(text).join(' '));
      original.apply(win.console, args);
    };
    const onError = (e: ErrorEvent): void => this.record(`error event: ${text(e.error ?? e.message)}`);
    const onRejection = (e: PromiseRejectionEvent): void => this.record(`unhandled rejection: ${text(e.reason)}`);
    win.addEventListener('error', onError);
    win.addEventListener('unhandledrejection', onRejection);
    return () => {
      win.console.error = original;
      win.removeEventListener('error', onError);
      win.removeEventListener('unhandledrejection', onRejection);
    };
  }

  record(message: string): void {
    if (this.#current === null) this.page.push(message);
    else this.#list(this.#current).push(message);
  }

  /** Files errors under `card` while `fn` runs, including after its promise settles. */
  async during<T>(card: string, fn: () => T | Promise<T>): Promise<T> {
    const previous = this.#current;
    this.#current = card;
    try {
      return await fn();
    } finally {
      this.#current = previous;
    }
  }

  /** The synchronous form, for cleanups. */
  duringSync<T>(card: string, fn: () => T): T {
    const previous = this.#current;
    this.#current = card;
    try {
      return fn();
    } finally {
      this.#current = previous;
    }
  }

  of(card: string): string[] {
    return this.#byCard.get(card) ?? [];
  }

  #list(card: string): string[] {
    let list = this.#byCard.get(card);
    if (!list) this.#byCard.set(card, (list = []));
    return list;
  }
}
