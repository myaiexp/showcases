// raylib example: Text on a path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text on a path',
  summary: 'A sentence rides a closed spline, every glyph rotated to the curve with DrawTextPro. The path is sampled from GetSplinePointCatmullRom or GetSplinePointBasis, stretched so the text loops seamlessly, and its control points breathe until you drag them.',
  section: 'Text',
  tags: ['DrawTextPro', 'GetSplinePointCatmullRom', 'GetSplinePointBasis', 'MeasureTextEx', 'GetCodepointNext', 'DrawLineEx', 'ColorFromHSV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
