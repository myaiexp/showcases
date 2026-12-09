// niivue example: Colormap Type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colormap Type',
  summary:
    'colormapType 0 restricts the colorbar to cal_min..cal_max, 1 runs it from zero with transparent subthreshold voxels, and 2 runs it from zero with translucent subthreshold voxels.',
  section: 'Thresholding',
  tags: ['colormapType', 'cal_min', 'updateGLVolume'],
  docs: ['repo/packages/docs/docs/thresholding.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
