// opentype-js example: Glyph anatomy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glyph anatomy',
  summary:
    'A single glyph at full height with its outline, the points on the curve, the Bézier control points and their handles, its advance box and the font’s ascender, cap height, x-height, baseline and descender.',
  section: 'Highlights',
  tags: ['Font.charToGlyph', 'Glyph.getPath', 'Path.commands', 'Glyph.advanceWidth', 'os2', 'unitsPerEm'],
  docs: ['repo/README.md', 'repo/src/glyph.mjs', 'repo/src/path.mjs', 'repo/src/tables/os2.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
