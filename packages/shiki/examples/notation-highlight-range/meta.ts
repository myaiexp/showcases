// shiki example: Highlight a range of lines with a count
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight a range of lines with a count',
  summary:
    'The notation takes a count after a colon: highlight:3 on its own comment line marks the three lines below it. In the current matching algorithm counting starts at the line after the comment, and the comment line itself disappears.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationHighlight', '[!code highlight:3]', 'range', 'matchAlgorithm'],
  docs: ['repo/docs/packages/transformers.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
