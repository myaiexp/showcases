// party-js example: Petal storm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Petal storm',
  summary:
    'Bézier petals stream in from a strip along the left edge, tumbling in 3D. drag() with a low edge ratio turns their fall into side-to-side gliding, a custom gust behavior pushes them across on a slow wave, and soft lighting shades each turn. The slider sets the edge ratio.',
  section: 'Highlights',
  tags: ['drag edgeRatio', 'path shape', 'Path2D', 'Behavior', 'gradient', 'createLighting', 'emitFrom rect', 'end'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/docs/src/content/docs/concepts/shapes.mdx',
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/behavior/drag.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
