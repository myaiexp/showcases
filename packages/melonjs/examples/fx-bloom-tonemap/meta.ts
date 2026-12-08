// melonjs example: Bloom and Tone Mapping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bloom and Tone Mapping',
  summary:
    'BloomEffect bleeds bright pixels into their neighbours; a ToneMappingEffect added after it, last in the camera chain, rolls the sum off instead of clipping it to white.',
  section: 'Effects and shaders',
  tags: ['BloomEffect', 'ToneMappingEffect', 'blendMode', 'additive', 'setThreshold', 'setRadius'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
