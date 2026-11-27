// raylib example: Split-screen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Split-screen',
  summary: 'Two players race for orbs in one arena, each followed by their own Camera2D that is drawn into its own RenderTexture, with a rival arrow and a minimap. In the card two AIs play.',
  section: 'Core',
  tags: ['Camera2D', 'LoadRenderTexture', 'BeginTextureMode', 'BeginMode2D', 'DrawTextureRec', 'CheckCollisionCircleRec'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
