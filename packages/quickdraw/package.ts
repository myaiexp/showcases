// Quickdraw: framework-free infinite-canvas whiteboard engine with a JSON diff store
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Quickdraw',
  npm: '@quickdrawjs/core',
  tagline:
    'An MIT-licensed infinite-canvas whiteboard in one call: pressure ink, hand-drawn shapes, arrows, notes, pan and zoom, undo, themes, grids and PNG export, over a store whose every change is a JSON diff.',
  about:
    'createQuickdraw(container) drops a complete whiteboard into any element: tools, a floating toolbar, a board menu and keyboard shortcuts. Behind it sit two objects. The editor owns tools, styles, selection, the camera, theme and grid, and every toolbar button is a public method, so a page can hide the toolbar and drive the board from its own controls. The store is a flat map of immutable records; every transaction emits one diff of added, removed and updated records, tagged with its source. That one JSON shape is the save format, the undo history (invertDiff, composeDiff) and the sync protocol: ship user diffs to peers and apply theirs as remote, and remote changes stay out of local undo. The gallery drives the real tools with a scripted pointer in its cards, and every board, store and diff comes from @quickdrawjs/core 0.3.',
  category: 'Interaction',
  homepage: 'https://tryquickdraw.com',
  docsUrl: 'https://tryquickdraw.com/docs/',
  repo: 'https://github.com/quickdrawjs/quickdraw',
  added: '2026-12-08',
  // The gallery opens on what the engine does at full stretch.
  lead: [
    'sketching-hand',
    'two-tabs-one-board',
    'stroke-replay',
    'live-mirror',
    'collaborative-undo',
    'theme-melt',
    'infinite-zoom',
    'laser-presenter',
    'shape-zoo',
    'pressure-ink',
    'export-filmstrip',
    'minimap',
  ],
  // Highlights first, then the docs' sidebar order (apps/docs/content/_meta.js) without the
  // React and React Native pages, then the engine exports the type declarations document.
  sections: [
    'Highlights',
    'Getting started',
    'Plain JavaScript',
    'Persistence',
    'Real-time sync',
    'Headless & custom UI',
    'Themes, colors & grids',
    'Exporting images',
    'The corner mark',
    'Keyboard shortcuts',
    'The data model',
    'Engine exports',
  ],
});
