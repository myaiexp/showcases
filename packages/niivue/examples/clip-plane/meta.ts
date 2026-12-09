// niivue example: Clip Plane
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Clip Plane',
  summary:
    'setClipPlane([depth, azimuth, elevation]) slices the 3D render with a plane so the inside shows. Depth 0 is the centre, about 1.7 the far edge, and above 2 means no clipping.',
  section: 'Clip Planes',
  tags: ['setClipPlane', 'SLICE_TYPE.RENDER', 'setRenderAzimuthElevation'],
  docs: ['repo/packages/docs/docs/clip.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
