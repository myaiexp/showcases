// opentype-js example: What parse throws
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'What parse throws',
  summary:
    'opentype.parse on bytes that are not a usable font (empty, zeros, text, a zip header, WOFF2, a truncated real font): the error each one raises.',
  section: 'Loading',
  tags: ['opentype.parse', 'Error', 'WOFF2'],
  docs: ['repo/README.md', 'repo/src/opentype.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
