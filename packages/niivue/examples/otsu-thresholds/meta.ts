// niivue example: Otsu Thresholds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Otsu Thresholds',
  summary:
    'findOtsu(levels) returns the intensity cut points that best split the image into 2, 3 or 4 classes. Here they become display thresholds: raising cal_min to a cut point hides everything darker.',
  section: 'Image Processing',
  tags: ['findOtsu', 'cal_min', 'updateGLVolume'],
  docs: [
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/processing/ImageProcessing.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
