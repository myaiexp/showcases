// niivue example: Crosshair Location Readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Crosshair Location Readout',
  summary:
    'Niivue calls nv.onLocationChange whenever the crosshair moves, with the position in millimetres, the voxel and the intensity under it. The location\'s string field is ready to show as text.',
  section: 'Getting Started',
  tags: ['onLocationChange', 'NiiVueLocation', 'string', 'moveCrosshairInVox'],
  docs: ['repo/packages/docs/docs/events.mdx', 'repo/packages/docs/docs/index.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
