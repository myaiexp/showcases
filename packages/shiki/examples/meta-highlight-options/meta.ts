// shiki example: Meta highlight: className and zeroIndexed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Meta highlight: className and zeroIndexed',
  summary:
    'transformerMetaHighlight takes className to name the class it adds and zeroIndexed to read the numbers in braces from 0. The same meta {0,2} marks lines one and three of the code with zeroIndexed and a different selection without it.',
  section: '@shikijs/transformers',
  tags: ['transformerMetaHighlight', 'className', 'zeroIndexed', 'meta'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/meta-highlight.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
