// tsparticles example: Filter effect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filter effect',
  summary:
    'The filter effect applies canvas filters to each particle, here a hue rotation, a blur and extra brightness.',
  section: 'Effects',
  tags: [
    'particles.effect.type',
    'effect.options.filter.hueRotate',
    'effect.options.filter.blur',
    'effect.options.filter.brightness',
  ],
  docs: [
    'repo/markdown/Options/Particles/Effect.md',
    'repo/markdown/Options/Plugins/Effects.md',
    'repo/effects/filter/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
