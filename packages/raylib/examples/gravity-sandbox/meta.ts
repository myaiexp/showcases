// raylib example: Gravity sandbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gravity sandbox',
  summary: "Newtonian n-body gravity in raymath Vector2 calls: a star and its planets, a binary, or a collapsing cloud. Drag to aim and release to launch a body with a predicted path; bodies that touch merge and keep their momentum.",
  section: 'raymath',
  tags: ['Vector2Subtract', 'Vector2Normalize', 'Vector2LengthSqr', 'Vector2Lerp', 'Vector2Rotate', 'DrawCircleGradient', 'GetMouseWheelMove'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
