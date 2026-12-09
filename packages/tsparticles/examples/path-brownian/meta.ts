// tsparticles example: Brownian path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brownian path',
  summary: 'A Brownian walk: the heading drifts by small random angles, damped so turns stay gentle.',
  section: 'Paths',
  tags: ['move.path.generator', 'trail', 'move.path.options.angleDelta', 'move.path.options.damping'],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/brownian/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
