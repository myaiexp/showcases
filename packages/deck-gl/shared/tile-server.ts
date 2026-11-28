// Pretend tile server: tiles.example answered with bytes made in code
// The tiled layers (MVTLayer, TerrainLayer, Tile3DLayer, WMSLayer) normally need a server.
// Each one loads through loaders.gl, whose `fetch` load option swaps the network for a
// function, so every example keeps its documented URL template and nothing leaves the page:
//   loadOptions: tileLoadOptions()   // { fetch: tileServer.fetch }
import { serveMvt } from './tile-mvt.ts';
import { serveTerrain } from './tile-terrain.ts';
import { serveTiles3d } from './tile-3d.ts';
import { serveWms } from './tile-wms.ts';

/** The one host the pretend server answers on; any other host is refused. */
export const TILE_HOST = 'https://tiles.example';

/** What a route hands back: the bytes (or text) and their MIME type. */
export interface Reply {
  body: Uint8Array<ArrayBuffer> | Blob | string;
  type: string;
  /** HTTP status, default 200. */
  status?: number;
}

/** A route answers a path (segments after the first) and query, or returns null for a 404. */
export type Route = (path: string[], url: URL) => Reply | null | Promise<Reply | null>;

const ROUTES: Record<string, Route> = {
  vector: serveMvt,
  terrain: serveTerrain,
  '3d': serveTiles3d,
  wms: serveWms,
};

export interface ServedRequest {
  url: string;
  status: number;
  ms: number;
}

const listeners = new Set<(r: ServedRequest) => void>();
let served = 0;

/** Small, steady latency per URL (15 to 75 ms) so tiles arrive one after another, as they do from a server. */
function latency(url: string): number {
  let h = 2166136261;
  for (let i = 0; i < url.length; i++) h = Math.imul(h ^ url.charCodeAt(i), 16777619);
  return 15 + ((h >>> 0) % 60);
}

function wait(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('aborted', 'AbortError'));
    const id = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(id);
        reject(new DOMException('aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

/**
 * fetch()-compatible: resolves a Response for any https://tiles.example/<route>/... URL.
 * Anything else is refused with a TypeError, as an offline fetch fails, so a stray URL in an
 * example is loud instead of a request.
 */
async function tileFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const url = new URL(href, TILE_HOST);
  if (!(url.hostname === 'tiles.example' || url.hostname.endsWith('.tiles.example'))) {
    throw new TypeError(`tile server: ${url.hostname} is not a pretend host (no network in the gallery)`);
  }
  const t0 = performance.now();
  const signal = init?.signal ?? (input instanceof Request ? input.signal : null);
  await wait(latency(href), signal);
  const [route, ...path] = url.pathname.split('/').filter(Boolean);
  const handler = route ? ROUTES[route] : undefined;
  const reply = handler ? await handler(path.map(decodeURIComponent), url) : null;
  const status = reply ? (reply.status ?? 200) : 404;
  served++;
  for (const fn of listeners) fn({ url: href, status, ms: performance.now() - t0 });
  const response = new Response(reply ? reply.body : 'not found', {
    status,
    headers: { 'content-type': reply ? reply.type : 'text/plain' },
  });
  // loaders.gl picks a loader by the URL's extension when the MIME type does not decide it.
  Object.defineProperty(response, 'url', { value: href });
  return response;
}

export const tileServer = {
  fetch: tileFetch,
  /** Requests answered since the page loaded. */
  get served(): number {
    return served;
  },
  /** Calls `fn` for every answered request; returns the function that stops it. */
  watch(fn: (r: ServedRequest) => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

/**
 * loaders.gl options that route a layer's requests to the pretend server. Spread more into
 * the same object for the layer's own loaders (`{ ...tileLoadOptions(), mvt: {...} }`).
 * The function is given twice, because the layers read it from two places:
 * - top-level `fetch` wins for load(): a layer's default `fetch` prop rewrites `core.fetch`
 *   into `{ signal }` whenever a request can be aborted (every tile), which turns a function
 *   there into plain fetch options and sends the request to the network;
 * - `core.fetch` is the only one a data source reads (WMSLayer's WMSSource).
 */
export function tileLoadOptions(): { fetch: typeof tileFetch; core: { fetch: typeof tileFetch } } {
  return { fetch: tileFetch, core: { fetch: tileFetch } };
}

// ---- PNG painting, shared by the terrain and WMS routes ---------------------------------

/** Encodes RGBA pixels (row 0 on top) as a PNG. */
export async function pngFromPixels(width: number, height: number, rgba: Uint8ClampedArray<ArrayBuffer>): Promise<Blob> {
  const image = new ImageData(rgba, width, height);
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext('2d')!.putImageData(image, 0, 0);
    return canvas.convertToBlob({ type: 'image/png' });
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.putImageData(image, 0, 0);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png encode failed'))), 'image/png'));
}

/** Paints with a 2D context and encodes the result as a PNG. */
export async function pngFromDrawing(width: number, height: number, draw: (g: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D) => void): Promise<Blob> {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    draw(canvas.getContext('2d')!);
    return canvas.convertToBlob({ type: 'image/png' });
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png encode failed'))), 'image/png'));
}

// ---- slippy-map maths -------------------------------------------------------------------

/** Longitude at a fractional tile x. */
export function tileLng(x: number, z: number): number {
  return (x / 2 ** z) * 360 - 180;
}

/** Latitude at a fractional tile y (web mercator, y down). */
export function tileLat(y: number, z: number): number {
  const n = Math.PI - (2 * Math.PI * y) / 2 ** z;
  return (Math.atan(Math.sinh(n)) * 180) / Math.PI;
}
