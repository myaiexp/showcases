// niivue example: Overlay Blend in the Render
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Overlay Blend in the Render',
  summary:
    'opts.renderOverlayBlend sets how strongly an overlay shows inside the 3D render. At 0 only the brain is visible; at 1 the activations burn through it.',
  section: 'Volume Rendering',
  tags: ['renderOverlayBlend', 'updateGLVolume', 'SLICE_TYPE.RENDER'],
  docs: ['repo/packages/niivue/src/niivue/index.ts', 'repo/packages/docs/docs/thresholding.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
