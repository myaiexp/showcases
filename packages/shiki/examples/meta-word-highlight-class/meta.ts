// shiki example: Meta word highlight with a class name
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Meta word highlight with a class name',
  summary:
    'className renames the class transformerMetaWordHighlight uses, and words written with escaped slashes can contain a slash. The card marks a path and a word with two different class names in turn.',
  section: '@shikijs/transformers',
  tags: ['transformerMetaWordHighlight', 'className', 'meta'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/meta-highlight-word.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
