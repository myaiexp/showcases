// quickdraw example: Theme Melt
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Theme Melt',
  summary:
    'A board using all twelve color names plus ink, a highlighter band and a sticky note flips between light and dark every few seconds. setTheme fades the old paper out instead of cutting, and the caption reads the paper and ink values that changed from THEMES.',
  section: 'Highlights',
  tags: ['setTheme', 'THEMES', 'COLOR_IDS', 'crossfade'],
  docs: ['repo/apps/docs/content/theming.mdx', 'repo/packages/core/src/editor.js', 'repo/packages/core/src/palette.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
