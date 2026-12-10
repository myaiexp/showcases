// phaser example: Intersection tests
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Intersection tests',
  summary:
    'Three intersection pairs on moving shapes: circle against rectangle, a rotating line against a circle, and triangle against triangle. Each outline turns red when the boolean test is true, and the Get… functions mark the crossing points.',
  section: 'Geometry and Math',
  tags: ['Geom.Intersects.CircleToRectangle', 'GetCircleToRectangle', 'GetLineToCircle', 'TriangleToTriangle', 'strokeCircleShape'],
  docs: ['repo/skills/geometry-and-math/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
