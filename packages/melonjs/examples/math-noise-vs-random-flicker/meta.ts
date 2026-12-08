// melonjs example: Noise versus Math.random and sines for a flicker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Noise versus Math.random and sines for a flicker',
  summary:
    'Three traces of the same torch: Math.random jitters, a sum of sines repeats, and Noise.getNoise1d drifts without a pattern. Each also drives a flame dot, and the same seed gives the same noise every run.',
  section: 'Math',
  tags: ['Noise', 'Noise.getNoise1d', 'math.randomFloat'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-math/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
