// shiki example: transformerRenderWhitespace position
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerRenderWhitespace position',
  summary:
    'transformerRenderWhitespace splits spaces and tabs into spans with the classes space and tab, and position chooses which ones: all, boundary, trailing or leading. CSS draws a dot and an arrow in each span, so the choice becomes visible.',
  section: '@shikijs/transformers',
  tags: ['transformerRenderWhitespace', 'position', 'all', 'boundary', 'trailing', 'leading'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/render-whitespace.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
