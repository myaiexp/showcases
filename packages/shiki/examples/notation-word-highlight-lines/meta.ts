// shiki example: Word highlight limited to a number of lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Word highlight limited to a number of lines',
  summary:
    'Adding a line count after the word, as in word:Hello:1, limits the highlighting to that many lines below the comment instead of everything after it. The variants show the same word with no limit, one line and two lines.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationWordHighlight', '[!code word:Hello:1]', 'highlighted-word'],
  docs: ['repo/docs/packages/transformers.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
