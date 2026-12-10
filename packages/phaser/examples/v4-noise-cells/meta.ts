// phaser example: Cellular and White Noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cellular and White Noise',
  summary:
    'Three noise objects side by side: white noise, NoiseCell2D in sharp mode, and NoiseCell2D in soft mode. The cell patterns drift by changing noiseOffset.',
  section: 'v4 Rendering',
  tags: ['add.noise', 'add.noisecell2d', 'noiseMode', 'noiseVariation', 'noiseOffset'],
  docs: ['repo/skills/v4-new-features/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
