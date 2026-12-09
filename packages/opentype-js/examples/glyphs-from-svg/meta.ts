// opentype-js example: Glyphs from SVG path data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glyphs from SVG path data',
  summary:
    'Letters whose outlines are SVG d strings: Path.fromSVG turns each string into a Path, and the Glyphs made from them are set as text.',
  section: 'Crafting Fonts',
  tags: ['Path.fromSVG', 'new Glyph', 'new Font'],
  docs: ['repo/README.md', 'repo/src/path.mjs', 'repo/src/glyph.mjs', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
