// niivue example: Shepp-Logan Phantom Render
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shepp-Logan Phantom Render',
  summary:
    'The 3D Shepp-Logan head phantom, a classic tomography test object made of nested ellipsoids, rendered with a clip plane that opens it up to show the inner structure.',
  section: 'Volume Rendering',
  tags: ['SLICE_TYPE.RENDER', 'setClipPlane', 'setVolumeRenderIllumination'],
  docs: ['repo/packages/docs/docs/layouts.mdx', 'repo/packages/docs/docs/clip.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
