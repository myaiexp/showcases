// raylib example: Spline track
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spline track',
  summary: 'Drag the control points of a closed track and switch between linear, Catmull-Rom, cubic Bezier and B-spline curves. A car drives the curve at constant speed, found by sampling GetSplinePoint*.',
  section: 'Shapes',
  tags: ['DrawSplineCatmullRom', 'DrawSplineBezierCubic', 'DrawSplineBasis', 'GetSplinePointCatmullRom', 'GetSplinePointBezierCubic', 'DrawRectanglePro'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
