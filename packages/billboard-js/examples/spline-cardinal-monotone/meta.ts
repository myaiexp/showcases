// billboard-js example: Spline: Cardinal vs Monotone
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spline: Cardinal vs Monotone',
  summary:
    'spline.interpolation.type picks the curve. Cardinal (the default) can overshoot between points; monotone-x never goes past the neighbouring values.',
  section: 'Line & Spline',
  tags: ['spline.interpolation.type', 'cardinal', 'monotone-x'],
  docs: [
    'repo/src/config/Options/shape/spline.ts',
    'repo/src/config/Options/common/title.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
