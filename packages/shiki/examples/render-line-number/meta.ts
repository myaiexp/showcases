// shiki example: transformerRenderLineNumber
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerRenderLineNumber',
  summary:
    'transformerRenderLineNumber puts a span with the class line-number at the start of every line, containing the number. Without CSS it is part of the text; the style here makes it dim and right-aligned in a gutter.',
  section: '@shikijs/transformers',
  tags: ['transformerRenderLineNumber', 'line-number'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/render-line-number.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
