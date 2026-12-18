// opentype-js example: A colour font made in code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A colour font made in code',
  summary:
    'A whole COLR/CPAL colour font assembled in the page: piece glyphs, base glyphs for A, B and C, three palettes from palettes.add and layer stacks from layers.add, drawn with getPath and the usePalette option.',
  section: 'Highlights',
  tags: ['Font', 'Glyph', 'Font.palettes.add', 'Font.layers.add', 'usePalette', 'COLR', 'CPAL'],
  docs: ['repo/README.md', 'repo/src/palettes.mjs', 'repo/src/layers.mjs', 'repo/src/glyph.mjs', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
