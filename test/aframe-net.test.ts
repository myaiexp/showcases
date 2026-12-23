// The A-Frame iframe's offline guard: which URLs become blobs, pass through or throw OfflineError
import { describe, expect, it, vi } from 'vitest';
import { CDN_ROOT, OfflineError, guardThree, guardWindow, rewriter } from '../packages/aframe/shared/net.ts';

const PAGE = 'https://gallery.test/showcases/frame.html';
const FONT = 'fonts/Roboto-msdf.json';
const FONT_BLOB = 'blob:https://gallery.test/font';

/** A window with only what the guard patches, recording the requests that get through. */
function guardedWindow() {
  const fetched: unknown[][] = [];
  const opened: unknown[][] = [];
  class XHR {
    open(...args: unknown[]): void {
      opened.push([this, ...args]);
    }
  }
  const win = {
    location: new URL(PAGE),
    fetch: (...args: unknown[]) => {
      fetched.push(args);
      return Promise.resolve('response');
    },
    XMLHttpRequest: XHR,
  };
  const rewrite = rewriter(win as unknown as Window, new Map([[FONT, FONT_BLOB]]));
  guardWindow(win as unknown as Window, rewrite);
  return { win: win as unknown as Window, XHR, rewrite, fetched, opened };
}

describe('rewriter', () => {
  const { rewrite } = guardedWindow();

  it('maps a CDN file to its blob', () => {
    expect(rewrite(CDN_ROOT + FONT)).toBe(FONT_BLOB);
  });

  it('throws, naming the URL, for a CDN file it does not have', () => {
    expect(() => rewrite(`${CDN_ROOT}controllers/hand.glb`)).toThrow(OfflineError);
    expect(() => rewrite(`${CDN_ROOT}controllers/hand.glb`)).toThrow('https://cdn.aframe.example/controllers/hand.glb');
  });

  it.each([
    'https://unpkg.com/aframe.js',
    '//unpkg.com/aframe.js',
    'http://gallery.test/insecure.png',
    'https://gallery.test:8443/other-port.png',
    'https://cdn.aframe.example.evil.test/fonts/Roboto-msdf.json',
  ])('throws for another origin: %s', (url) => {
    expect(() => rewrite(url)).toThrow(OfflineError);
  });

  it.each(['data:image/png;base64,AAAA', 'blob:https://gallery.test/1', 'blob:null/1', 'https://gallery.test/a.png', '/a.png', 'a.png', '#id', 'http://['])(
    'leaves a local or unparseable URL as it is: %s',
    (url) => {
      expect(rewrite(url)).toBe(url);
    },
  );
});

describe('guarded fetch', () => {
  it('fetches the blob of a CDN file, passing the options on', async () => {
    const { win, fetched } = guardedWindow();
    const init = { cache: 'no-store' } as const;
    await expect(win.fetch(CDN_ROOT + FONT, init)).resolves.toBe('response');
    expect(fetched).toEqual([[FONT_BLOB, init]]);
  });

  it('hands a local request on untouched', async () => {
    const { win, fetched } = guardedWindow();
    const request = new Request('https://gallery.test/a.png');
    await win.fetch(request);
    expect(fetched[0]![0]).toBe(request);
  });

  /** A URL object made in the iframe: not an instance of the gallery page's URL class. */
  const frameUrl = (href: string): URL => ({ href, toString: () => href }) as unknown as URL;

  it.each([
    ['a string', 'https://unpkg.com/a.js'],
    ['a URL', new URL('https://unpkg.com/a.js')],
    ["the iframe's own URL", frameUrl('https://unpkg.com/a.js')],
    ['a Request', new Request('https://unpkg.com/a.js')],
  ])('rejects, without throwing or fetching, a remote URL given as %s', async (_kind, input) => {
    const { win, fetched } = guardedWindow();
    const result = win.fetch(input);
    await expect(result).rejects.toThrow(OfflineError);
    expect(fetched).toEqual([]);
  });
});

describe('guarded XMLHttpRequest', () => {
  it('opens the blob of a CDN file, on the same request and with the other arguments', () => {
    const { XHR, opened } = guardedWindow();
    const xhr = new XHR();
    xhr.open('GET', CDN_ROOT + FONT, true);
    expect(opened).toEqual([[xhr, 'GET', FONT_BLOB, true]]);
    expect(opened[0]![0]).toBe(xhr);
  });

  it('throws from open() for a remote URL, opening nothing', () => {
    const { XHR, opened } = guardedWindow();
    expect(() => new XHR().open('GET', 'https://unpkg.com/a.js')).toThrow(OfflineError);
    expect(() => new XHR().open('GET', new URL('https://unpkg.com/a.js'))).toThrow(OfflineError);
    expect(opened).toEqual([]);
  });
});

it("guardThree routes three's loading manager through the rewriter", () => {
  const { rewrite } = guardedWindow();
  const setURLModifier = vi.fn();
  guardThree({ setURLModifier }, rewrite);
  const modify = setURLModifier.mock.calls[0]![0] as (url: string) => string;
  expect(modify(CDN_ROOT + FONT)).toBe(FONT_BLOB);
  expect(() => modify('https://unpkg.com/a.png')).toThrow(OfflineError);
});
