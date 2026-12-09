// opentype-js example: Kerning pairs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Kerning pairs',
  summary:
    'Font.getKerningValue for pairs such as AV, To, Ty and LT: the value in font units and the gap the pair closes, with kerning off and on.',
  section: 'Font',
  tags: ['Font.getKerningValue', 'kerning', 'GPOS'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
