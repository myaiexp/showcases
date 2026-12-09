// opentype-js example: Word wrap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Word wrap',
  summary:
    'A paragraph laid out line by line by measuring words with Font.getAdvanceWidth; the slider moves the right margin.',
  section: 'Font',
  tags: ['Font.getAdvanceWidth', 'Font.getPath', 'layout'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
