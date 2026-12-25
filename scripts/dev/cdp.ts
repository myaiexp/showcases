// A small Chrome DevTools Protocol client: one WebSocket to a browser, and one tab in it

/** The part of WebSocket used here, so a test can stand in for the browser. */
export interface Socket {
  addEventListener(type: string, listener: (event: Event) => void): void;
  send(text: string): void;
  close(): void;
}

interface Message {
  id?: number;
  method?: string;
  sessionId?: string;
  result?: Record<string, unknown>;
  error?: { message: string };
}

interface Waiting {
  method: string;
  sessionId: string | undefined;
  resolve(result: Record<string, unknown>): void;
  reject(err: Error): void;
}

const BROWSER_GONE = 'the browser went away';
const PAGE_CRASHED = 'the page crashed';

export class Cdp {
  /** Why no command can be answered any more; null while the browser is there. */
  gone: string | null = null;
  readonly #socket: Socket;
  readonly #waiting = new Map<number, Waiting>();
  readonly #crashed = new Set<string>();
  #id = 0;

  constructor(socket: Socket) {
    this.#socket = socket;
    socket.addEventListener('message', (event) => this.#receive(JSON.parse(String((event as MessageEvent).data)) as Message));
    socket.addEventListener('close', () => {
      this.gone = BROWSER_GONE;
      this.#drop(() => true, BROWSER_GONE);
    });
  }

  /** Whether the tab of `sessionId` crashed. Chrome answers nothing for it after that. */
  crashed(sessionId: string): boolean {
    return this.#crashed.has(sessionId);
  }

  send(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<Record<string, unknown>> {
    const why = this.gone ?? (sessionId && this.crashed(sessionId) ? PAGE_CRASHED : null);
    if (why) return Promise.reject(new Error(why));
    return new Promise((resolve, reject) => {
      const id = ++this.#id;
      this.#waiting.set(id, { method, sessionId, resolve, reject });
      this.#socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  close(): void {
    this.#socket.close();
  }

  #receive(message: Message): void {
    if (message.method === 'Inspector.targetCrashed' && message.sessionId) {
      this.#crashed.add(message.sessionId);
      this.#drop((w) => w.sessionId === message.sessionId, PAGE_CRASHED);
    }
    const waiting = message.id === undefined ? undefined : this.#waiting.get(message.id);
    if (!waiting) return;
    this.#waiting.delete(message.id!);
    if (message.error) waiting.reject(new Error(`${waiting.method}: ${message.error.message}`));
    else waiting.resolve(message.result ?? {});
  }

  #drop(which: (w: Waiting) => boolean, why: string): void {
    for (const [id, w] of this.#waiting) {
      if (!which(w)) continue;
      this.#waiting.delete(id);
      w.reject(new Error(why));
    }
  }
}

/** Connects to the address Chrome prints when it starts with --remote-debugging-port. */
export function connect(url: string): Promise<Cdp> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    socket.addEventListener('open', () => resolve(new Cdp(socket)), { once: true });
    socket.addEventListener('error', () => reject(new Error(`cannot connect to the browser at ${url}`)), { once: true });
  });
}

export interface Page {
  goto(url: string): Promise<void>;
  /** The JSON value of `expression`, awaited when it is a promise. Rejects when it throws. */
  evaluate<T>(expression: string): Promise<T>;
  /** Why this tab will never answer again, or null. */
  gone(): string | null;
}

/** Opens a new tab. */
export async function openPage(cdp: Cdp): Promise<Page> {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const attached = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const session = attached['sessionId'] as string;
  // Chrome reports a crash only to a session that enabled Inspector.
  await cdp.send('Inspector.enable', {}, session);
  return {
    async goto(url) {
      const { errorText } = await cdp.send('Page.navigate', { url }, session);
      if (errorText) throw new Error(`${url}: ${String(errorText)}`);
    },
    async evaluate<T>(expression: string) {
      const reply = (await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, session)) as {
        result: { value?: unknown };
        exceptionDetails?: { text: string; exception?: { description?: string } };
      };
      const thrown = reply.exceptionDetails;
      if (thrown) throw new Error(thrown.exception?.description ?? thrown.text);
      return reply.result.value as T;
    },
    gone: () => cdp.gone ?? (cdp.crashed(session) ? PAGE_CRASHED : null),
  };
}
