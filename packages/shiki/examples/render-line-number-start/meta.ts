// shiki example: Line numbers from any start
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line numbers from any start',
  summary:
    'The start option sets the first number and classLineNumber renames the class. A code excerpt taken from the middle of a file can carry its real line numbers, here starting at 1, 42 or 118.',
  section: '@shikijs/transformers',
  tags: ['transformerRenderLineNumber', 'start', 'classLineNumber'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/render-line-number.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
