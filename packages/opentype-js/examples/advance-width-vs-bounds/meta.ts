// opentype-js example: Advance width vs bounds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Advance width vs bounds',
  summary:
    'Font.getAdvanceWidth against Path.getBoundingBox for the README’s two cases: a trailing space widens the advance only, and an overhanging script f is wider than its advance.',
  section: 'Font',
  tags: ['Font.getAdvanceWidth', 'Path.getBoundingBox'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/path.mjs', 'repo/src/bbox.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
