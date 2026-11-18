// raylib example: Side-scroller camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Side-scroller camera',
  summary: 'A runner crosses an endless generated level while a Camera2D leads the motion, eases toward it, kicks its zoom in on hard landings, and three parallax hill layers scroll at fractions of the camera.',
  section: 'Core',
  tags: ['Camera2D', 'BeginMode2D', 'SetRandomSeed', 'GetRandomValue', 'CheckCollisionRecs', 'GetFrameTime'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
