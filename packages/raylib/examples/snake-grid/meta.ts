// raylib example: Snake
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Snake',
  summary: 'A grid snake whose body glides smoothly between cells as it grows and speeds up. Cards are played by a breadth-first path finder that refuses moves that would trap it.',
  section: 'Shapes',
  tags: ['DrawLineEx', 'DrawCircleV', 'DrawCircleGradient', 'DrawRing', 'GetKeyPressed', 'Vector2Lerp'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
