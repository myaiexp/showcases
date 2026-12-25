// Dev server plugin: a page opened with ?still never reloads or hot-updates
import type { Plugin } from 'vite';

/**
 * Why this exists (idea #8716): several builders share one worktree's dev server, and an edit
 * by one of them reloads every open page, so another's screenshot catches a blank page.
 * `http://localhost:5173/?still#/d3/daylight` opts that page out: Vite's client gets a
 * WebSocket that never opens, so it hears of no update. The server stays as it is: other
 * pages reload, new example folders reach the registry's globs, and opening the URL again shows
 * the current files. A server without HMR would do neither of the last two.
 *
 * An example's iframe is a page of its own with a client of its own, so the query is read from
 * the top page. Modules a still page has not loaded yet are served as they are at that moment.
 */
const SCRIPT = `
(() => {
  let search;
  try { search = window.top.location.search; } catch { return; }
  if (!new URLSearchParams(search).has('still')) return;
  window.WebSocket = new Proxy(window.WebSocket, {
    construct(Native, args) {
      if (args[1] !== 'vite-hmr') return Reflect.construct(Native, args);
      return Object.assign(new EventTarget(), { readyState: 0, OPEN: 1, send() {}, close() {} });
    },
  });
})();
`;

export const stillPage: Plugin = {
  name: 'still-page',
  apply: 'serve',
  // A classic inline script runs before any module script, so before Vite's client connects.
  transformIndexHtml: () => [{ tag: 'script', children: SCRIPT, injectTo: 'head-prepend' }],
};
