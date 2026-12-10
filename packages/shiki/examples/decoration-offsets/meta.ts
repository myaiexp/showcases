// shiki example: Decoration by offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Decoration by offset',
  summary:
    'start and end may also be plain numbers: 0-indexed offsets into the whole code string, counting newlines. Slide the two ends along the text and the decorated characters follow.',
  section: 'Decorations',
  tags: ['decorations', 'start', 'end', 'offset', 'codeToHtml'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
