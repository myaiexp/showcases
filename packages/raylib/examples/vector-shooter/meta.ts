// raylib example: Vector shooter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vector shooter',
  summary: 'A wireframe ship flies a wrap-around field of shards that split into smaller ones when shot. Rocks are DrawPolyLinesEx polygons, the ship a DrawTriangleLines hull; cards are flown by an AI pilot that leads its shots.',
  section: 'Shapes',
  tags: ['DrawPolyLinesEx', 'DrawTriangleLines', 'DrawLineEx', 'CheckCollisionCircles', 'Vector2Rotate', 'GetRandomValue'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
