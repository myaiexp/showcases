// shiki example: transformerNotationHighlight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerNotationHighlight',
  summary:
    'A comment saying code highlight, or the short form hl, marks its own line: the line gets the class highlighted and the pre gets has-highlighted. The CSS here tints highlighted lines and dims the others when any is present.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationHighlight', '[!code highlight]', '[!code hl]', 'highlighted'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/notation-highlight.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
