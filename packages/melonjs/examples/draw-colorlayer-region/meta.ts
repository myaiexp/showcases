// melonjs example: ColorLayer: a backdrop, and a coloured rectangle in the world
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ColorLayer: a backdrop, and a coloured rectangle in the world',
  summary:
    'A ColorLayer fills the whole canvas with one colour wherever the camera is. Given a size and floating false it becomes a rectangle in the world instead, which scrolls with the camera.',
  section: 'Camera and drawing',
  tags: ['ColorLayer', 'ColorLayer.resize', 'floating', 'anchorPoint', 'app.viewport.follow'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
