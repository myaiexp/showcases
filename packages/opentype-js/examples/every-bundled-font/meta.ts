// opentype-js example: Every bundled font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Every bundled font',
  summary:
    'One sample line set in each of the repo’s test fonts, parsed side by side, each labelled with its family name from getEnglishName.',
  section: 'Loading',
  tags: ['opentype.parse', 'Font.getEnglishName', 'Font.draw'],
  docs: ['repo/README.md', 'repo/src/opentype.mjs', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
