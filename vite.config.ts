// Vite build and vitest config for the gallery SPA
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { readExtraDeps } from './scripts/dev/extra-deps.ts';
import { globInvalidate } from './scripts/dev/glob-invalidate.ts';
import { bundleGuard } from './scripts/dev/bundle-guard.ts';
import { packageWatcher } from './scripts/dev/package-watcher.ts';
import { serverRecord } from './scripts/dev/server-record-plugin.ts';
import { stillPage } from './scripts/dev/still-page.ts';
import { blocklyMedia } from './scripts/vite/blockly-media.ts';
import { buildGuard } from './scripts/vite/build-guard.ts';
import { cesiumAssets } from './scripts/vite/cesium-assets.ts';
import { packageModules } from './scripts/vite/package-modules.ts';
import { threeAddonsOnWebgpu } from './scripts/vite/three-addons.ts';

const ROOT = fileURLToPath(new URL('.', import.meta.url));

/**
 * Pizzicato replaces AudioNode.prototype.connect page-wide when it loads, dropping
 * connect()'s output and input indices (which Tone.js and others rely on). Every bare
 * `pizzicato` import resolves to packages/pizzicato/shared/entry.ts, which captures the
 * native method first and reinstalls one that keeps both. entry.ts itself imports the
 * library by its file path, which this does not match.
 */
const pizzicatoEntry = {
  name: 'pizzicato-entry',
  enforce: 'pre' as const,
  resolveId(id: string) {
    return id === 'pizzicato' ? fileURLToPath(new URL('./packages/pizzicato/shared/entry.ts', import.meta.url)) : null;
  },
};

export default defineConfig({
  // packageWatcher: packages/ is watched per directory and its vendored docs not at all,
  // because chokidar's per-file watches ran the VPS out of inotify watches. globInvalidate:
  // a file added while a glob over it is being transformed no longer leaves it cached stale.
  // stillPage: a page opened with ?still never reloads on an edit (idea #8716).
  // cesiumAssets, blocklyMedia: CesiumJS's workers and imagery and Blockly's sprites, cursors and
  // sounds are loaded at run time, not imported. bundleGuard: under pnpm dev, the server exits
  // rather than bundle dependencies inside itself (scripts/dev/serve.ts). serverRecord: one
  // dev server per worktree, and a second start gets the running one's URL (idea #9011).
  // packageModules: a package's metadata, mounts and sources are lazy modules of its own, so the
  // app does not list 19,000 examples (ideas #8928, #10085).
  // buildGuard: the whole-site build is refused where it cannot fit (idea #8816).
  plugins: [
    buildGuard,
    packageModules(),
    threeAddonsOnWebgpu,
    pizzicatoEntry,
    cesiumAssets(),
    blocklyMedia(),
    packageWatcher(),
    globInvalidate,
    stillPage,
    bundleGuard({ enabled: process.env['SHOWCASES_DEV_LAUNCHER'] === '1', root: ROOT }),
    serverRecord({
      enabled: !process.env['VITEST'],
      root: ROOT,
      launcherPid: process.env['SHOWCASES_DEV_LAUNCHER_PID'] ? Number(process.env['SHOWCASES_DEV_LAUNCHER_PID']) : null,
    }),
  ],
  resolve: {
    alias: [
      { find: '@/', replacement: fileURLToPath(new URL('./src/', import.meta.url)) },
      // plotly.js's `main` is its CommonJS source tree (hundreds of modules, stackgl shims,
      // an inlined MapLibre worker). Its own built bundle is what the docs load from a
      // <script> tag; TypeScript still reads the types from lib/index.d.ts.
      { find: /^plotly\.js$/, replacement: 'plotly.js/dist/plotly.min.js' },
      // @antv/l7-component's `browser` field points at its UMD bundle, which has no ESM
      // exports, so `export * from '@antv/l7-component'` in @antv/l7 would export no
      // Marker, Popup or controls in the browser build. Its `module` build has them.
      { find: /^@antv\/l7-component$/, replacement: '@antv/l7-component/es/index.js' },
    ],
  },
  // Relative asset URLs + hash routing: the build runs under any subpath with no rewrites.
  base: './',
  // Parquet is not a type Vite knows, so `?inline` on one fails without this. The Mosaic vgplot
  // gallery imports the docs' .parquet datasets as data URLs, so cards never fetch them.
  assetsInclude: ['**/*.parquet'],
  // Examples start workers with { type: 'module' }; the default 'iife' rejects a worker's
  // top-level await and dynamic import().
  worker: { format: 'es' },
  optimizeDeps: {
    // Vite's default scan entries are every **/*.html, which includes the HTML in vendored
    // docs. Some of it imports code that does not resolve here, and one failed import makes
    // Vite skip the whole startup scan. Every dependency is then found one page at a time,
    // and each find re-bundles all of them and reloads every open page.
    // scan-examples.ts: the app's own way to an example goes through a plugin the scan does not run.
    entries: ['**/*.html', '!packages/*/docs/**', 'src/dev/scan-examples.ts'],
    // Imports the running server met that the bundle lacked (scripts/dev/extra-deps.ts).
    include: readExtraDeps(ROOT),
  },
  build: {
    target: 'es2022',
  },
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts', 'test/**/*.test.ts'],
    environment: 'node',
    // Many tests import an example or a page loader themselves, so the first one in a file pays for the
    // transform. With several suites on one machine that passed vitest's 5 s, and the test it cut off
    // kept running into the next one's mocks.
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // Only `pnpm test:coverage` turns this on. It covers the app shell and the tooling: packages/
    // is thousands of visual examples, which a percentage says nothing about.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'scripts/**/*.ts'],
      exclude: ['**/*.test.ts', '**/*.d.ts'],
      reporter: ['text'],
      reportsDirectory: 'node_modules/.cache/showcases-coverage',
      // A floor, set just under the measured numbers (73.6, 68.0, 74.4, 74.7 on 2026-12-26).
      // Raise it when tests raise them; never lower it to let untested code in.
      thresholds: { statements: 72, branches: 67, functions: 73, lines: 73 },
    },
  },
});
