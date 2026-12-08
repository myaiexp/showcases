// billboard-js example: Spline: Natural vs Basis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spline: Natural vs Basis',
  summary:
    'natural passes through every point as one smooth curve. basis only pulls toward the points, so it cuts the corners.',
  section: 'Line & Spline',
  tags: ['spline.interpolation.type', 'natural', 'basis'],
  docs: [
    'repo/src/config/Options/shape/spline.ts',
    'repo/src/config/Options/common/title.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
