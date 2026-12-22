// Starts a Web Worker and what runs in it; a failed start rejects and leaves no worker behind

/**
 * Runs `boot` on a new worker and returns what it resolves with; the worker then stays up. If the
 * worker's script fails to load or throws meanwhile, this rejects even when `boot` never settles:
 * DuckDB-WASM, for one, drops its pending requests unanswered on a worker error.
 */
export async function bootWorker<T>(url: string, boot: (worker: Worker) => Promise<T>): Promise<T> {
  const worker = new Worker(url);
  const broken = new Promise<never>((_resolve, reject) => {
    const fail = (event: ErrorEvent): void => reject(new Error(`worker ${url} failed: ${event.message || 'script did not load'}`));
    worker.addEventListener('error', fail, { once: true });
  });
  try {
    return await Promise.race([boot(worker), broken]);
  } catch (err) {
    worker.terminate();
    throw err;
  }
}
