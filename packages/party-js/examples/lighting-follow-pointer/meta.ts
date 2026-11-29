// party-js example: Light following the pointer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Light following the pointer',
  summary:
    'A grid of fixed tilted tiles lit by a light function that follows the pointer over the pane. The lighting function turns the coefficient into brightness.',
  section: 'Colors and lighting',
  tags: ['light', 'lighting', 'LightingFn', 'randomOrientation'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/render/lighting.ts',
    'repo/src/render/frame.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
