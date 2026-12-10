// shiki example: A decoration across several lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A decoration across several lines',
  summary:
    'A range whose start and end are on different lines is wrapped once per line, so a function body can be tinted as one block. The range moves from the whole function to its body to its last two lines.',
  section: 'Decorations',
  tags: ['decorations', 'start', 'end', 'multi-line', 'DecorationItem'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
