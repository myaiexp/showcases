// melonjs example: ColorMatrixEffect Chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'ColorMatrixEffect Chain',
  summary:
    'A ColorMatrixEffect holds a 4x4 colour matrix with chainable brightness, contrast, saturate, hueRotate, sepia and invertColors calls; reset() starts over. Sliders rebuild the chain live.',
  section: 'Effects and shaders',
  tags: ['ColorMatrixEffect', 'brightness', 'contrast', 'saturate', 'hueRotate', 'sepia', 'invertColors', 'reset'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
