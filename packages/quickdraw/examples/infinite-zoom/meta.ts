// quickdraw example: Infinite Zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Infinite Zoom',
  summary:
    'Five nested scenes, each a third the size of the last, on one infinite canvas. The camera dives from 8% to 750% and back, and the grid doubles and halves its spacing around a 40px step, fading new lines in.',
  section: 'Highlights',
  tags: ['setCamera', "on('camera')", 'grid', 'geo', 'text scale', 'transact'],
  docs: [
    'repo/apps/docs/content/headless.mdx',
    'repo/apps/docs/content/theming.mdx',
    'repo/apps/docs/content/data-model.mdx',
    'repo/packages/core/src/editor.js',
    'repo/packages/core/src/shapes.js',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
