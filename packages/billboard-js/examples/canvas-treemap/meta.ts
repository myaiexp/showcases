// billboard-js example: Canvas: Treemap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Canvas: Treemap',
  summary:
    'A treemap of file sizes painted on a canvas; treemap.tile picks the layout algorithm and the tile borders follow canvas.theme.',
  section: 'Canvas Rendering',
  tags: ['render.mode', 'canvas', 'treemap', 'treemap.tile', 'treemap.label'],
  docs: [
    'repo/CHANGELOG-v4.md',
    'repo/src/config/Options/shape/treemap.ts',
    'repo/CANVAS_THEME_SELECTORS.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
