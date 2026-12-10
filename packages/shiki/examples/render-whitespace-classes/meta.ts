// shiki example: Whitespace with your own class names
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Whitespace with your own class names',
  summary:
    'classSpace and classTab rename the classes transformerRenderWhitespace gives to spaces and tabs. Here they become ws-dot and ws-arrow, and the CSS follows the names, which is how the transformer fits a stylesheet you already have.',
  section: '@shikijs/transformers',
  tags: ['transformerRenderWhitespace', 'classSpace', 'classTab'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/render-whitespace.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
