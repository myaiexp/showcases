// melonjs example: Sepia, Desaturate and Invert Presets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sepia, Desaturate and Invert Presets',
  summary:
    'SepiaEffect, DesaturateEffect and InvertEffect are ColorMatrixEffect presets with an intensity from 0 (the sprite as drawn) to 1 (fully applied); one sprite each, intensities pulsing.',
  section: 'Effects and shaders',
  tags: ['SepiaEffect', 'DesaturateEffect', 'InvertEffect', 'setIntensity'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
