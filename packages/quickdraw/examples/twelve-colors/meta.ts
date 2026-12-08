// quickdraw example: Twelve Named Colors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Twelve Named Colors',
  summary:
    'Shapes store a color name, never a hex value. Two boards share one store, one light and one dark, and each of the twelve COLOR_IDS resolves to its own stroke, fill and note color per theme; the readout prints the values from THEMES.',
  section: 'Themes, colors & grids',
  tags: ['COLOR_IDS', 'THEMES', 'createQuickdraw', 'store', 'setTheme'],
  docs: ['repo/apps/docs/content/theming.mdx', 'repo/packages/core/src/palette.js', 'repo/packages/core/types/index.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
