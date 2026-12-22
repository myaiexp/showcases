// One GET for vendoring: a time limit per attempt, and retries for failures that may pass
const TIMEOUT_MS = 30_000;
const ATTEMPTS = 3;

export interface Page {
  ok: boolean;
  status: number;
  /** Where the request ended up after redirects. */
  url: string;
  type: string;
  body: string;
}

/**
 * The page at `url`, body included, whatever its HTTP status. A dropped connection, a timeout
 * and a 5xx are tried three times in all. A 5xx that lasts is returned like any other status;
 * a connection that never holds throws an error naming the URL.
 */
export async function request(url: string): Promise<Page> {
  for (let attempt = 1; ; attempt++) {
    let failure: string;
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'showcases-vendor-docs' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      // Read here, so a connection lost halfway through the body is retried too.
      const body = await res.text();
      if (res.status < 500 || attempt === ATTEMPTS) {
        return { ok: res.ok, status: res.status, url: res.url || url, type: res.headers.get('content-type') ?? '', body };
      }
      failure = `HTTP ${res.status}`;
    } catch (err) {
      failure = reason(err);
      if (attempt === ATTEMPTS) throw new Error(`${url}: ${failure}`, { cause: err });
    }
    console.warn(`  ! ${url}: ${failure}, retrying (${attempt} of ${ATTEMPTS - 1})`);
    await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** (attempt - 1)));
  }
}

/** fetch() reports every network failure as "fetch failed"; what went wrong is in its cause. */
function reason(err: unknown): string {
  if (!(err instanceof Error)) return String(err);
  const { code, message } = (err.cause ?? {}) as { code?: string; message?: string };
  const cause = code ?? message;
  return cause ? `${err.message} (${cause})` : err.message;
}
