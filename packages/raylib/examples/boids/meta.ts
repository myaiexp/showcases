// raylib example: Boids
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Boids',
  summary: "A flock of triangles steered by separation, alignment and cohesion, each rule a few Vector2 calls, while a red hawk on the cursor scatters them. Sliders weight the rules live; click adds more boids.",
  section: 'raymath',
  tags: ['Vector2Normalize', 'Vector2Scale', 'Vector2ClampValue', 'Vector2DistanceSqr', 'Vector2Angle', 'Vector2Rotate', 'DrawTriangle'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
