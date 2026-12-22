// Downloads one of the site's own files before a library sees it, so a failure can be tried again

/** The file's bytes. Rejects on an HTTP error too, where fetch alone resolves with the error page. */
export async function download(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.arrayBuffer();
}

/**
 * Downloads the file, then calls `use` with a blob: URL of it, revoked when `use` settles. For a
 * library that takes a URL and keeps a failed download (Vizzu) or never reports it (DuckDB).
 * WebAssembly.instantiateStreaming wants the type to be 'application/wasm'.
 */
export async function withLocalCopy<T>(url: string, type: string, use: (localUrl: string) => Promise<T>): Promise<T> {
  const local = URL.createObjectURL(new Blob([await download(url)], { type }));
  try {
    return await use(local);
  } finally {
    URL.revokeObjectURL(local);
  }
}
