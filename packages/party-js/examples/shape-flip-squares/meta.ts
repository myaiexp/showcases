// party-js example: From 3D to 2D: flipping squares
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'From 3D to 2D: flipping squares',
  summary:
    'A row of squares turning around the vertical axis, each 18 degrees further than the last. Each narrows to a line edge-on and then shows its back; depth is ignored.',
  section: 'Shapes',
  tags: ['particleInit.orientation', 'particleInit.angularVelocity', 'Quat'],
  docs: [
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/src/render/projection.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
