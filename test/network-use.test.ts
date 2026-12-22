// Tests the network scan on small sources: what counts as a request, and what does not
import { describe, expect, it } from 'vitest';
import { networkProblems } from './network-allowlist.ts';
import { networkUses } from './network-use.ts';

const uses = (src: string, file = 'main.ts'): string[] => networkUses(file, src).map((u) => u.use);

describe('request APIs', () => {
  it.each([
    ['fetch(url)', 'fetch'],
    ['const r = await (await fetch(`/a/${id}`)).json()', 'fetch'],
    ['window.fetch(url)', 'fetch'],
    ['globalThis.fetch?.(url)', 'fetch'],
    ["self['fetch'](url)", 'fetch'],
    ['new XMLHttpRequest()', 'XMLHttpRequest'],
    ['new window.WebSocket(url)', 'WebSocket'],
    ['new EventSource(url)', 'EventSource'],
    ['navigator.sendBeacon(url)', 'sendBeacon'],
    ['importScripts(url)', 'importScripts'],
  ])('%s', (src, use) => expect(uses(src)).toEqual([use]));

  it.each([
    ['a comment', '// fetch(url)\n/* new WebSocket(url) */ const a = 1;'],
    ['sample code in a string', "const code = `await fetch('/api/users')`; say('fetch(url)');"],
    ["another object's fetch method", 'server.fetch(url); const s = { fetch(u: string) { return u; } };'],
    ['a type', 'let xhr: XMLHttpRequest; let f: typeof fetch;'],
    ['a pretend server that patches fetch', 'globalThis.fetch = (input) => answer(input);'],
  ])('leaves %s alone', (_name, src) => expect(uses(src)).toEqual([]));
});

describe('remote addresses', () => {
  it.each([
    ["loadTexture('https://cdn.lib.dev/wood.png')", 'cdn.lib.dev'],
    ['loadTexture(`https://cdn.lib.dev/${name}.png`)', 'cdn.lib.dev'],
    ["loadTexture('//CDN.lib.dev/wood.png')", 'cdn.lib.dev'],
    ["import x from 'https://esm.sh/x'", 'esm.sh'],
    ["socket.open('wss://live.lib.dev')", 'live.lib.dev'],
    ["const html = '<a href=\"https://lib.dev/docs\">docs</a>'", 'lib.dev'],
  ])('%s', (src, use) => expect(uses(src)).toEqual([use]));

  it('reports each host once per file, on its first line', () => {
    const src = "\nload('https://a.dev/1');\nload('https://a.dev/2');\nload('https://b.dev/1');";
    expect(networkUses('main.ts', src)).toEqual([
      { use: 'a.dev', line: 2 },
      { use: 'b.dev', line: 4 },
    ]);
  });

  it.each([
    ['XML namespaces', "document.createElementNS('http://www.w3.org/2000/svg', 'svg')"],
    ['reserved names, which no one can own', "link('https://example.com/a', 'https://api.example/b', 'https://notes.test')"],
    ['data: and blob: URLs', "img.src = 'data:image/png;base64,AA//bb.cc'; a.src = 'blob:x';"],
    ['a comment', "// see https://lib.dev/docs\nconst a = 'x';"],
    ['a method called url()', "say('api.url(\"https://mirror.api.example\", true)')"],
    ['a // comment inside sample code', "const code = 'a() //b.c is a comment';"],
  ])('leaves %s alone', (_name, src) => expect(uses(src)).toEqual([]));
});

describe('loads the browser starts by itself, reserved host or not', () => {
  it.each([
    ["img.src = 'https://example.com/a.png'"],
    ["img.setAttribute('src', 'https://example.com/a.png')"],
    ["const image = { src: 'https://example.com/a.png' }"],
    ["const html = `<img alt='' src=\"https://example.com/a.png\">`"],
    ["el.style.background = 'url(https://example.com/a.png)'"],
  ])('%s', (src) => expect(uses(src)).toEqual(['load from example.com']));

  it('a JSX src', () => {
    expect(uses('const a = <img src="https://example.com/a.png" />;', 'main.tsx')).toEqual(['load from example.com']);
  });
});

describe('stylesheets', () => {
  it.each([
    ["a { background: url('https://cdn.lib.dev/a.png') }", 'load from cdn.lib.dev'],
    ['a { background: url(//cdn.lib.dev/a.png) }', 'load from cdn.lib.dev'],
    ["@import 'https://fonts.lib.dev/css';", 'load from fonts.lib.dev'],
  ])('%s', (css, use) => expect(uses(css, 'style.css')).toEqual([use]));

  it('leaves data: URLs, fragments and comments alone', () => {
    const css = '/* url(https://lib.dev/a) */ a { background: url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\'/>"); filter: url(#f) }';
    expect(uses(css, 'style.css')).toEqual([]);
  });
});

it('throws on a source it cannot parse instead of passing it', () => {
  expect(() => networkUses('main.ts', 'fetch(url')).toThrow(/main\.ts/);
});

describe('the allowlist', () => {
  const found = [
    { file: 'shared/a.ts', use: 'fetch', line: 3 },
    { file: 'examples/b/main.ts', use: 'lib.dev', line: 7 },
  ];
  const why = 'a reason';

  it('reports every use that no entry covers', () => {
    expect(networkProblems(found, [])).toEqual(['shared/a.ts:3: fetch', 'examples/b/main.ts:7: lib.dev']);
  });

  it('covers a use in the one file an entry names, or package-wide without a file', () => {
    expect(networkProblems(found, [{ use: 'fetch', file: 'shared/a.ts', why }, { use: 'lib.dev', why }])).toEqual([]);
  });

  it('reports a use in another file, and the entry that then covers nothing', () => {
    expect(networkProblems(found.slice(0, 1), [{ use: 'fetch', file: 'shared/z.ts', why }])).toEqual([
      'shared/a.ts:3: fetch',
      expect.stringMatching(/'fetch' in shared\/z\.ts is no longer used/),
    ]);
  });
});
