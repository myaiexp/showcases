// niivue example: Gradient Opacity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gradient Opacity',
  summary:
    'setGradientOpacity(amount) makes a voxel\'s opacity depend on how fast intensity changes around it, so surfaces between tissues solidify while flat interiors stay see-through.',
  section: 'Volume Rendering',
  tags: ['setGradientOpacity', 'setVolumeRenderIllumination'],
  docs: ['repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
