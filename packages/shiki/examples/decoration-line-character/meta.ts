// shiki example: Decoration by line and character
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Decoration by line and character',
  summary:
    'A decoration wraps a range given as zero-indexed line and character positions in a class of your choosing. The range cycles over words, a call and a whole statement, and the decoration object that produced it is printed under the code.',
  section: 'Decorations',
  tags: ['decorations', 'start', 'end', 'Position', 'properties', 'codeToHtml'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
