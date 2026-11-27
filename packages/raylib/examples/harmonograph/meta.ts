// raylib example: Harmonograph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Harmonograph',
  summary: 'Four damped pendulums trace a curve that is drawn progressively, the old part with DrawLineStrip and the head with DrawSplineLinear, blended additively with colour sliding along the path.',
  section: 'Shapes',
  tags: ['DrawLineStrip', 'DrawSplineLinear', 'BLEND_ADDITIVE', 'ColorFromHSV', 'Fade', 'SetRandomSeed'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
