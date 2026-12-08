// billboard-js example: Spline: Catmull-Rom vs Linear
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spline: Catmull-Rom vs Linear',
  summary:
    'catmull-rom is a smooth curve through the points, and linear turns the spline into plain segments. Both are values of spline.interpolation.type.',
  section: 'Line & Spline',
  tags: ['spline.interpolation.type', 'catmull-rom', 'linear'],
  docs: [
    'repo/src/config/Options/shape/spline.ts',
    'repo/src/config/Options/common/title.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
