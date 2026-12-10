// phaser example: Rays against a polygon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rays against a polygon',
  summary:
    'A point moves inside an irregular Polygon and casts 72 rays with Geom.Line.SetToAngle. GetLineToPolygon finds where each ray first meets a wall, and the rays are drawn as a light fan.',
  section: 'Geometry and Math',
  tags: ['Geom.Polygon', 'Intersects.GetLineToPolygon', 'Line.SetToAngle', 'Polygon.Contains'],
  docs: ['repo/skills/geometry-and-math/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
