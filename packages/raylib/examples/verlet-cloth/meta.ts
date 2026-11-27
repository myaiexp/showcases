// raylib example: Verlet cloth
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Verlet cloth',
  summary: "A banner of a thousand point masses joined by distance constraints, integrated with Verlet from raymath Vector2 calls. Grab it with the left button, slash it with the right, and turn up the wind until the links tear.",
  section: 'raymath',
  tags: ['Vector2Subtract', 'Vector2Length', 'Vector2Scale', 'Vector2CrossProduct', 'Vector2Lerp', 'CheckCollisionPointLine', 'DrawTriangle'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
