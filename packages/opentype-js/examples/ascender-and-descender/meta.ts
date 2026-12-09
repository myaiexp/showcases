// opentype-js example: Ascender and descender
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ascender and descender',
  summary:
    'A crafted font’s unitsPerEm, ascender and descender drawn as guide lines; the sliders rebuild the Font with new metrics and the line box follows.',
  section: 'Crafting Fonts',
  tags: ['Font.unitsPerEm', 'Font.ascender', 'Font.descender', 'new Font'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
