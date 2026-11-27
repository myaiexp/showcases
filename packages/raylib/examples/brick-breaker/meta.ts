// raylib example: Brick breaker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brick breaker',
  summary: 'A paddle, a ball and six rows of bricks: the ball bounces off the paddle by hit position, breaks bricks with a spark burst, and speeds up. Cards play themselves with an AI paddle.',
  section: 'Shapes',
  tags: ['CheckCollisionCircleRec', 'GetCollisionRec', 'DrawRectangleRounded', 'DrawCircleGradient', 'DrawRectangleGradientV', 'Fade'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
