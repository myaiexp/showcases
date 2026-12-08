// quickdraw example: Grid Backdrops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grid Backdrops',
  summary:
    'setGrid steps one board through all six backdrops: bare paper, lines, ruled, dots, crosses and iso. In the full view a select drives it, and editor.on("grid") keeps that select in step with the ⋮ menu.',
  section: 'Themes, colors & grids',
  tags: ['setGrid', 'GRID_IDS', "editor.on('grid')"],
  docs: ['repo/apps/docs/content/theming.mdx', 'repo/packages/core/src/palette.js', 'repo/packages/core/types/index.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
