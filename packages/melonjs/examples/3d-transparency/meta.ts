// melonjs example: Transparent and Additive Meshes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Transparent and Additive Meshes',
  summary:
    'A mesh fades with setOpacity and is drawn in a second, back-to-front pass that blends; transparent: true with blendMode additive turns a soft-edged quad into a glow that adds to the scene instead of sitting on it.',
  section: '3D',
  tags: ['setOpacity', 'transparent', 'blendMode', 'additive', 'depthTest', 'Mesh', 'Sprite3d'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-3d/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
