// opentype-js example: Craft a font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Craft a font',
  summary:
    'The README’s recipe in full: a .notdef and a few letters drawn with Path moveTo and lineTo, wrapped in new Font, then text set in the font you just made.',
  section: 'Crafting Fonts',
  tags: ['Path.moveTo', 'Path.lineTo', 'Glyph', 'Font', '.notdef'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
