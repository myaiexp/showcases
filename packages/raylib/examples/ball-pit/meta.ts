// raylib example: Ball pit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ball pit',
  summary: 'A couple of hundred elastic balls tumble under gravity you can tilt with the arrow keys. Grab one with the mouse and throw it: the speed of the cursor spring becomes the throw, and CheckCollisionCircles feeds an impulse solver.',
  section: 'Shapes',
  tags: ['CheckCollisionCircles', 'CheckCollisionPointCircle', 'DrawCircleV', 'DrawCircleLinesV', 'ColorFromHSV', 'Vector2ClampValue', 'DrawRectangleGradientV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
