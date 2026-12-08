// quickdraw example: Grid Follows Zoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grid Follows Zoom',
  summary:
    'setCamera pushes the zoom in and out on a slow sine. The grid spacing doubles and halves around its 40 px step and fades in rather than popping, so the backdrop stays readable at any scale. A slider scrubs the same zoom by hand.',
  section: 'Themes, colors & grids',
  tags: ['setCamera', 'setGrid', "editor.on('camera')", 'zoom'],
  docs: ['repo/apps/docs/content/theming.mdx', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
