// shiki example: transformerNotationFocus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerNotationFocus',
  summary:
    'A comment saying code focus marks its line as focused and the pre as has-focused. Style the other lines as blurred and dim and only the focused line stays sharp, as is done in documentation code samples; the focus moves from line to line.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationFocus', '[!code focus]', 'focused', 'has-focused'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/notation-focus.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
