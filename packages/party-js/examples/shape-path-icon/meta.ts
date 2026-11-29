// party-js example: Icons scaled into shape space
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Icons scaled into shape space',
  summary:
    'Three icons drawn on a 24 by 24 grid are moved to the origin and scaled with DOMMatrix and addPath, then picked per particle.',
  section: 'Shapes',
  tags: ['PathShape', 'Path2D', 'DOMMatrix', 'pick'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/shapes/shape.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
