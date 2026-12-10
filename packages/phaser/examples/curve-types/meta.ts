// phaser example: Curve types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Curve types',
  summary:
    'Each curve class draws itself with curve.draw. For each one two dots travel with t from 0 to 1: one through getPoint(t) and one through getPointAt(t), so the uneven and the even spacing can be compared.',
  section: 'Curves and Paths',
  tags: ['Curves.Line', 'Curves.Spline', 'Curves.CubicBezier', 'Curves.QuadraticBezier', 'Curves.Ellipse', 'getPoint', 'getPointAt'],
  docs: ['repo/skills/curves-and-paths/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
