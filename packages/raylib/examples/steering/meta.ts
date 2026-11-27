// raylib example: Steering behaviours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Steering behaviours',
  summary: "Five agents show seek, flee, arrive, wander and path following, switchable live. Every behaviour is a few raymath Vector2 calls, and each agent draws its desired velocity, its velocity and the steering force that bridges them.",
  section: 'raymath',
  tags: ['Vector2Normalize', 'Vector2ClampValue', 'Vector2Rotate', 'Vector2DotProduct', 'Vector2Angle', 'Vector2Clamp', 'DrawTriangle'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
