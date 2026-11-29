// party-js example: Custom draw: glow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom draw: glow',
  summary:
    'A custom shape draws three circles of falling alpha with the canvas context. globalAlpha multiplies with the fill colour, so the glow still fades.',
  section: 'Shapes',
  tags: ['CustomShape', 'draw'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/shapes/shape.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
