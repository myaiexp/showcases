// opentype-js example: Remix a font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Remix a font',
  summary:
    'A new Font assembled from glyphs of two parsed fonts: Abril Fatface capitals and Fira Sans lowercase, each copied with new Glyph({ path, advanceWidth }).',
  section: 'Crafting Fonts',
  tags: ['new Glyph', 'new Font', 'Glyph.path', 'Font.charToGlyph'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
