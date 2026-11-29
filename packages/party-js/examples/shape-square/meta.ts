// party-js example: Square aspectRatio and cornerRadius
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Square aspectRatio and cornerRadius',
  summary:
    'Three spinning squares with sliders for aspectRatio (the longer side stays 1) and cornerRadius (clamped to half the short side).',
  section: 'Shapes',
  tags: ['SquareShape', 'aspectRatio', 'cornerRadius'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/shapes/square.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
