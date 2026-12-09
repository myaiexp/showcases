// niivue example: Additive Overlay Blending
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Additive Overlay Blending',
  summary:
    'By default overlays blend like transparent sheets. setAdditiveBlend(true) mixes them like emitted light, so where two contrasts overlap the colours add.',
  section: 'Thresholding',
  tags: ['setAdditiveBlend', 'isAdditiveBlend', 'loadVolumes'],
  docs: ['repo/packages/docs/docs/thresholding.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
