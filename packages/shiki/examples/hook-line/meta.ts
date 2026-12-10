// shiki example: line hook adds data-line and classes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'line hook adds data-line and classes',
  summary:
    'The line hook receives each line element and its 1-based number. This one writes data-line, adds an even or odd class and a highlight class to chosen lines; CSS draws the numbers from the data attribute.',
  section: 'Transformers',
  tags: ['line', 'addClassToHast', 'transformers', 'data-line'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
