// phaser example: Bezier control points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bezier control points',
  summary:
    'A cubic Bézier\'s four points are plain Vector2 fields. Two control points orbit and the curve is redrawn each frame; evenly spaced beads from getDistancePoints and a tangent on a moving bead show the live shape.',
  section: 'Curves and Paths',
  tags: ['Curves.CubicBezier', 'p1', 'p2', 'updateArcLengths', 'getTangentAt', 'getDistancePoints'],
  docs: ['repo/skills/curves-and-paths/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
