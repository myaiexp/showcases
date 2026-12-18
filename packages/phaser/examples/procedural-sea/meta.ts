// phaser example: Procedural Sea
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Procedural Sea',
  summary:
    'A seascape with no textures at all: a two-band Gradient sky, layered NoiseSimplex2D clouds added on top, and soft-edged NoiseCell2D water whose offsets drift with the wind.',
  section: 'Highlights',
  tags: ['add.gradient', 'bands', 'add.noisesimplex2d', 'noiseFlow', 'noiseWarpAmount', 'add.noisecell2d', 'noiseMode', 'noiseOffset'],
  docs: [
    'repo/skills/v4-new-features/SKILL.md',
    'repo/src/gameobjects/gradient/typedefs/GradientQuadConfig.js',
    'repo/src/display/typedefs/ColorBandConfig.js',
    'repo/src/gameobjects/noise/noisesimplex2d/typedefs/NoiseSimplex2DQuadConfig.js',
    'repo/src/gameobjects/noise/noisecell2d/typedefs/NoiseCell2DQuadConfig.js',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
