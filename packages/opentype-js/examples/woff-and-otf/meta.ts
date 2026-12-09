// opentype-js example: WOFF and OTF
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WOFF and OTF',
  summary:
    'The same Fira Sans parsed from its .woff and its .otf: one text drawn from each, with the byte size of each file and how many glyph outlines match.',
  section: 'Loading',
  tags: ['opentype.parse', 'WOFF', 'OTF', 'Glyph.path'],
  docs: ['repo/README.md', 'repo/src/opentype.mjs', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
