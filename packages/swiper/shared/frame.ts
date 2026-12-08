// An iframe page running its own Swiper, for Hash Navigation and History
//
// Both modules rewrite the page URL (location.hash, history.pushState/replaceState), and the
// gallery routes on the hash. So an example that needs them gets a document of its own: the
// UMD build (swiper-bundle.min.js, every module installed) is loaded into an iframe, and the
// iframe's `window`/`location`/`history` are the ones the modules touch.
//
// The document is written with document.open() from this page, which gives it this page's URL
// (not about:srcdoc, where pushState throws). It then has a real same-origin path to rewrite;
// a pushState inside it changes only the iframe's location, never the gallery's hash.
import type SwiperClass from 'swiper';
import swiperUrl from '../../../node_modules/swiper/swiper-bundle.min.js?url';
import swiperCssUrl from 'swiper/swiper-bundle.css?url';
import type { Stage } from './stage.ts';

export interface SwiperFrame {
  iframe: HTMLIFrameElement;
  win: Window;
  doc: Document;
  /** The iframe's own Swiper constructor. Wrap every `new frame.Swiper(...)` in `stage.own(...)`. */
  Swiper: typeof SwiperClass;
  /** Like shared/dom.ts `h`, but builds its elements in the iframe's document (and realm). */
  h: (tag: string, attrs?: FrameAttrs | FrameKid[] | string, kids?: FrameKid[] | string) => HTMLElement;
}

type FrameKid = Node | string | null | undefined | false;
type FrameAttrs = Record<string, string | number | boolean | null | undefined>;

/** `tag.class.class#id` with attrs and children, created with `doc` so Swiper sees same-realm nodes. */
function frameH(doc: Document): SwiperFrame['h'] {
  return (tag, attrs, kids) => {
    if (Array.isArray(attrs) || typeof attrs === 'string') {
      kids = attrs;
      attrs = undefined;
    }
    const [head = '', id] = tag.split('#');
    const [name, ...classes] = head.split('.');
    const el = doc.createElement(name || 'div');
    if (classes.length) el.className = classes.join(' ');
    if (id) el.id = id;
    for (const [key, value] of Object.entries(attrs ?? {})) {
      if (value === null || value === undefined || value === false) continue;
      el.setAttribute(key, value === true ? '' : String(value));
    }
    for (const kid of typeof kids === 'string' ? [kids] : (kids ?? [])) {
      if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
    }
    return el;
  };
}

export interface FrameOptions {
  /** CSS for the iframe document (the example's own page, so not scoped). */
  css?: string;
}

const BASE_CSS = `html,body{margin:0;height:100%;background:#0f1218;color:#eef0f5;font:14px/1.4 system-ui,sans-serif}
:root{--swiper-theme-color:#7aa2ff;color-scheme:dark}`;

function load(el: HTMLScriptElement | HTMLLinkElement, what: string): Promise<void> {
  return new Promise((resolve, reject) => {
    el.addEventListener('load', () => resolve(), { once: true });
    el.addEventListener('error', () => reject(new Error(`could not load ${what}`)), { once: true });
  });
}

/**
 * Appends an iframe filling `stage.root`, loads Swiper into it and resolves once the global
 * `Swiper` exists. The stage removes the iframe on cleanup, which stops everything inside.
 */
export async function swiperFrame(stage: Stage, opts: FrameOptions = {}): Promise<SwiperFrame> {
  const iframe = document.createElement('iframe');
  iframe.className = 'sw-frame';
  iframe.title = 'Swiper in its own page';
  iframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0f1218';
  stage.root.append(iframe);
  // Owned first, so it is destroyed last: swipers made inside the frame are destroyed before it goes.
  stage.own({ destroy: () => iframe.remove() });

  const win = iframe.contentWindow;
  const doc = iframe.contentDocument;
  if (!win || !doc) throw new Error('iframe has no document');
  doc.open();
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}\n${opts.css ?? ''}</style></head><body></body></html>`,
  );
  doc.close();
  // The page now has this page's URL, hash included: start the iframe from a clean location.
  win.history.replaceState(null, '', win.location.pathname + win.location.search);

  const link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL(swiperCssUrl, document.baseURI).href;
  const script = doc.createElement('script');
  script.src = new URL(swiperUrl, document.baseURI).href;
  const ready = Promise.all([load(link, 'swiper css'), load(script, 'swiper script')]);
  doc.head.prepend(link);
  doc.head.append(script);
  await ready;
  stage.signal.throwIfAborted();

  return { iframe, win, doc, Swiper: (win as unknown as { Swiper: typeof SwiperClass }).Swiper, h: frameH(doc) };
}
