// opentype-js example: xScale and yScale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'xScale and yScale',
  summary:
    'Glyph.getPath with xScale and yScale options stretches each glyph from its font-unit outline, independent of fontSize.',
  section: 'Render Options',
  tags: ['xScale', 'yScale', 'Glyph.getPath'],
  docs: ['repo/src/glyph.mjs', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
