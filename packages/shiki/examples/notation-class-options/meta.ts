// shiki example: Notation transformers: classActive options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Notation transformers: classActive options',
  summary:
    'Every notation transformer can name the class it puts on its lines, on the pre and on the code element: classActiveLine, classActivePre and classActiveCode. The tag above the code is read back from the output and shows the class lists those options produced.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationHighlight', 'classActiveLine', 'classActivePre', 'classActiveCode'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/notation-highlight.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
