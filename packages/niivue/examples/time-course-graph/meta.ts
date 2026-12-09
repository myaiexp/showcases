// niivue example: Time Course at the Crosshair
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Time Course at the Crosshair',
  summary:
    'The graph option plots the value of the voxel under the crosshair across all frames of a 4D image. Click different places and the curve changes; the marker shows the current frame.',
  section: 'Time Series',
  tags: ['graph', 'opacity', 'autoSizeMultiplanar', 'normalizeValues', 'setFrame4D'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/layouts.mdx',
    'repo/packages/niivue/src/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
