// niivue example: Statistical Overlay Thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Statistical Overlay Thresholds',
  summary:
    'A t-statistic overlay shows only values between its cal_min and cal_max. Raise cal_min to keep fewer, stronger voxels; cal_max sets where the colormap tops out. Set the properties, then call updateGLVolume.',
  section: 'Thresholding',
  tags: ['cal_min', 'cal_max', 'updateGLVolume', 'loadVolumes', 'colormap'],
  docs: ['repo/packages/docs/docs/thresholding.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
