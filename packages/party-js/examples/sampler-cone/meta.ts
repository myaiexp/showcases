// party-js example: cone angle, deviation and speed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'cone angle, deviation and speed',
  summary:
    'cone(angle, deviation, speed) makes velocities that fan out around a direction. Sliders set the angle and the width of the fan, and the speed is itself a range() sampler.',
  section: 'Samplers and randomness',
  tags: ['cone', 'range', 'spread'],
  docs: [
    'repo/docs/src/content/docs/concepts/samplers.mdx',
    'repo/src/samplers/cone.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
