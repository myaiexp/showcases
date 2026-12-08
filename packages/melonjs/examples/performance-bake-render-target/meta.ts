// melonjs example: Bake once, draw many with a CanvasRenderTarget
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bake once, draw many with a CanvasRenderTarget',
  summary:
    'A grid of eight hundred small rectangles is drawn call by call every frame, or painted once into a CanvasRenderTarget and drawn as one sprite. The read-out compares the time between GAME_BEFORE_DRAW and GAME_AFTER_DRAW.',
  section: 'Performance',
  tags: ['CanvasRenderTarget', 'rt.canvas', 'Sprite', 'event.GAME_BEFORE_DRAW', 'event.GAME_AFTER_DRAW', 'timer.getTime'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-performance/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
