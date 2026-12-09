// opentype-js example: Type specimen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Type specimen',
  summary:
    'A specimen sheet that turns through seven fonts: a giant Aa, the alphabet, figures and a pangram, all drawn with Font.draw, labelled from each font’s name table, glyph count and outline format.',
  section: 'Showcase',
  tags: ['Font.draw', 'Font.getEnglishName', 'Font.getAdvanceWidth', 'numGlyphs', 'outlinesFormat'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/tables/name.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
