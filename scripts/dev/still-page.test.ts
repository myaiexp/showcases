// ?still: a dev page that never hears of edits, so a screenshot is not cut short by a reload
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import type { HtmlTagDescriptor } from 'vite';
import { describe, expect, it } from 'vitest';
import { stillPage } from './still-page.ts';

const CONFIG = fileURLToPath(new URL('../../vite.config.ts', import.meta.url));

class NativeSocket extends EventTarget {
  readonly url: string;
  readonly native = true;
  constructor(url: string) {
    super();
    this.url = url;
  }
}

const [tag] = (stillPage.transformIndexHtml as () => HtmlTagDescriptor[])();

/** Runs the injected script in a window whose top page has this query string. */
function open(search: string): { WebSocket: new (url: string, protocol?: string) => { native?: boolean; url?: string } } {
  const win: Record<string, unknown> = { WebSocket: NativeSocket, EventTarget, URLSearchParams, top: { location: { search } } };
  win['window'] = win;
  vm.createContext(win);
  vm.runInContext(tag!.children as string, win);
  return win as unknown as ReturnType<typeof open>;
}

describe('with ?still on the page', () => {
  it("gives Vite's client a socket that never opens", () => {
    const { WebSocket } = open('?still');
    expect(new WebSocket('ws://localhost/', 'vite-hmr').native).toBeUndefined();
  });
  it('leaves every other socket alone', () => {
    const { WebSocket } = open('?pkg=d3&still');
    expect(new WebSocket('ws://example.test/', 'chat').native).toBe(true);
    expect(new WebSocket('ws://example.test/').url).toBe('ws://example.test/');
  });
});

it('without it, the page keeps its live connection', () => {
  const { WebSocket } = open('?pkg=d3');
  expect(new WebSocket('ws://localhost/', 'vite-hmr').native).toBe(true);
});

it('runs before any module script, in the dev server only', () => {
  // A classic script (no type) in the head: module scripts, Vite's client among them, wait for the parser.
  expect(tag).toMatchObject({ tag: 'script', injectTo: 'head-prepend' });
  expect(tag!.attrs).toBeUndefined();
  expect(stillPage.apply).toBe('serve');
  expect(readFileSync(CONFIG, 'utf8')).toMatch(/^ {4}stillPage,$/m);
});
