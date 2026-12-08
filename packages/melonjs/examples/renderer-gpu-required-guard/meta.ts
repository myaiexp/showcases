// melonjs example: Failing Loudly When a Scene Needs a GPU
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Failing Loudly When a Scene Needs a GPU',
  summary:
    'A scene built on Camera3d and meshes cannot draw on Canvas, so after init the example checks renderer.supportsDepthBuffer and shows a clear message instead of a broken frame; otherwise it draws a spinning lit mesh. AUTO makes the check meaningful.',
  section: 'Renderer backends',
  tags: ['supportsDepthBuffer', 'Camera3d', 'Mesh', 'video.AUTO', 'renderer.type', 'cameraClass'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderer-backends/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
