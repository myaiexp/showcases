// melonjs example: Orthographic Isometric Camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Orthographic Isometric Camera',
  summary:
    'camera.projection = orthographic drops the perspective foreshortening for a true isometric look; orbit with a quarter-turn yaw and atan(1/sqrt 2) pitch frames a grid of columns, and orthoHeight sets how much world is in view.',
  section: '3D',
  tags: ['projection', 'orthographic', 'orthoHeight', 'orbit', 'Camera3d', 'setClipPlanes'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
