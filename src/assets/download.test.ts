// download() rejects an error page; withLocalCopy() lends a blob: URL and takes it back
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { download, withLocalCopy } from './download.ts';

const bytes = new Uint8Array([0, 97, 115, 109]);
const realFetch = globalThis.fetch;

beforeEach(() => vi.stubGlobal('fetch', vi.fn(async () => new Response(bytes))));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('download', () => {
  it('returns the bytes', async () => {
    expect(new Uint8Array(await download('/a.wasm'))).toEqual(bytes);
  });

  it('rejects an HTTP error, naming the file and the status', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response('gone', { status: 404 }));
    await expect(download('/a.wasm')).rejects.toThrow('/a.wasm: HTTP 404');
  });
});

describe('withLocalCopy', () => {
  it('lends the file as a blob: URL of the given type, revoked once used', async () => {
    let lent = '';
    const type = await withLocalCopy('/a.wasm', 'application/wasm', async (url) => {
      lent = url;
      const res = await realFetch(url);
      expect(new Uint8Array(await res.arrayBuffer())).toEqual(bytes);
      return res.headers.get('content-type');
    });
    expect(type).toBe('application/wasm');
    await expect(realFetch(lent)).rejects.toThrow();
  });

  it('revokes the URL when its user fails, and never calls the user without the file', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    await expect(withLocalCopy('/a.wasm', 'application/wasm', () => Promise.reject(new Error('bad')))).rejects.toThrow('bad');
    expect(revoke).toHaveBeenCalledTimes(1);
    const use = vi.fn(async () => 1);
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('offline'));
    await expect(withLocalCopy('/a.wasm', 'application/wasm', use)).rejects.toThrow('offline');
    expect(use).not.toHaveBeenCalled();
  });
});
