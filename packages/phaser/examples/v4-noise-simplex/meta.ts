// phaser example: Simplex Noise Clouds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Simplex Noise Clouds',
  summary:
    'A NoiseSimplex2D object draws clouds on the GPU. Its noiseFlow value advances every frame so the pattern evolves in place, and a Gradient behind it supplies the sky.',
  section: 'v4 Rendering',
  tags: ['add.noisesimplex2d', 'noiseFlow', 'noiseIterations', 'noiseWarpAmount', 'noiseColorStart'],
  docs: ['repo/skills/v4-new-features/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
