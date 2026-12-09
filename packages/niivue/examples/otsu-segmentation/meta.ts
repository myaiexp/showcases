// niivue example: Otsu Segmentation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Otsu Segmentation',
  summary:
    'drawOtsu splits the scan into 2, 3 or 4 intensity classes with Otsu\'s method and paints each class into the drawing; findOtsu returns the thresholds.',
  section: 'Drawing',
  tags: ['drawOtsu', 'findOtsu'],
  docs: [
    'repo/packages/docs/docs/drawing.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/niivue/src/niivue/processing/ImageProcessing.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
