// niivue example: Nearest-Neighbour Interpolation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Nearest-Neighbour Interpolation',
  summary:
    'setInterpolation(true) shows voxels as crisp blocks instead of smoothly blending them. For thresholded maps this keeps exactly the voxels that survived.',
  section: 'Thresholding',
  tags: ['setInterpolation', 'isNearestInterpolation'],
  docs: ['repo/packages/docs/docs/thresholding.mdx', 'repo/packages/docs/docs/webgl.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
