// shiki example: transformerRenderIndentGuides
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerRenderIndentGuides',
  summary:
    'transformerRenderIndentGuides wraps each indentation step in a span with the class indent, and CSS can draw a vertical guide in it. Blank lines inside a block get empty indent spans, so the guides run unbroken through the whole function.',
  section: '@shikijs/transformers',
  tags: ['transformerRenderIndentGuides', 'indent'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/render-indent-guides.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
