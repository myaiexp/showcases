// opentype-js example: Kerning a crafted font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Kerning a crafted font',
  summary:
    'A crafted font has no GPOS, so Font.getKerningValue reads font.kerningPairs: set one ‘l,r’ glyph-index key and the pair pulls together.',
  section: 'Crafting Fonts',
  tags: ['Font.kerningPairs', 'Font.getKerningValue', 'kerning'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
