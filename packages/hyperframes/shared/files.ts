// Serves an example's nested compositions and pictures to its composition offline
//
// A composition points at files by relative path (`data-composition-src="compositions/card.html"`,
// `src="assets/logo.png"`). Pictures and other `data:`/`blob:` values are swapped in as they are.
// HTML files cannot be blob: URLs: the runtime refuses a `data-composition-src` whose path does not
// end in `.html`. So each one gets a made-up same-origin URL that keeps its path
// (`<origin>/__hyperframes-files/<n>/compositions/card.html`), and a small script put first in the
// composition's <head> answers `fetch()` for exactly those URLs from memory.
import { localize } from './libs.ts';

export interface Served {
  /** Relative path → the URL written into the compositions in its place. */
  urls: Map<string, string>;
  /** The `<script>` that answers fetches for the HTML files ('' when there are none). */
  shim: string;
}

let mounts = 0;

/** URLs for `files`, with every HTML file localized and pointing at the others' URLs. */
export async function serveFiles(files: Record<string, string>): Promise<Served> {
  const urls = new Map<string, string>();
  const html: [string, string][] = [];
  const prefix = `${location.origin}/__hyperframes-files/${++mounts}/`;
  for (const [path, value] of Object.entries(files)) {
    if (/^(data|blob):/.test(value)) urls.set(path, value);
    else {
      html.push([path, value]);
      urls.set(path, prefix + path.replace(/^\.\//, ''));
    }
  }
  const bodies: Record<string, string> = {};
  for (const [path, text] of html) bodies[urls.get(path)!] = swapPaths(await localize(text), urls);
  if (html.length === 0) return { urls, shim: '' };
  // JSON in a <script> must not contain "</script>": escape every "<".
  const json = JSON.stringify(bodies).replaceAll('<', '\\u003c');
  const shim = `<script>(() => {
  const files = ${json};
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url, document.baseURI).href;
    if (!(url in files)) return realFetch(input, init);
    return Promise.resolve(new Response(files[url], { headers: { "content-type": "text/html" } }));
  };
})();</script>`;
  return { urls, shim };
}

/** `html` with every `"path"` / `'path'` (and `./path`) attribute value replaced by its URL. */
export function swapPaths(html: string, urls: Map<string, string>): string {
  let out = html;
  for (const [path, url] of urls) {
    for (const p of [path, `./${path}`]) {
      out = out.replaceAll(`"${p}"`, `"${url}"`).replaceAll(`'${p}'`, `'${url}'`);
    }
  }
  return out;
}

/** `html` with `script` as the first thing in its <head> (or at the very start, with no head). */
export function headFirst(html: string, script: string): string {
  if (!script) return html;
  const head = /<head[^>]*>/i.exec(html);
  if (!head) return script + html;
  const at = head.index + head[0].length;
  return html.slice(0, at) + script + html.slice(at);
}
