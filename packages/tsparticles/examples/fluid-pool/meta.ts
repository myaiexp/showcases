// tsparticles example: A pool of particle fluid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A pool of particle fluid',
  summary:
    'Collisions in fluid mode replace pairwise bounces with a density solver, so particles under gravity pour, splash and settle into a pool. An emitter keeps the stream running and clicks drop in more.',
  section: 'Highlights',
  tags: ['collisions.mode', 'collisions.fluid', 'move.gravity', 'number.limit', 'emitters', 'push'],
  docs: [
    'repo/markdown/Options/Particles/Collisions.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/markdown/Options/Particles/Number.md',
    'repo/markdown/Options/Plugins/Emitters.md',
    'repo/interactions/particles/collisions/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
