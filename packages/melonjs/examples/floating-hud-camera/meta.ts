// melonjs example: Floating renderables: a HUD that ignores the camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Floating renderables: a HUD that ignores the camera',
  summary:
    'A camera follows a walking hero across a wide world. World objects slide past, while renderables with floating = true stay fixed in screen coordinates, which is what a HUD wants.',
  section: 'Renderables',
  tags: ['Renderable.floating', 'app.viewport.follow', 'app.viewport.setBounds', 'Text', 'Tween'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
