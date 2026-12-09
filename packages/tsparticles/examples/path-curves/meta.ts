// tsparticles example: Curves path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Curves path',
  summary: 'Each particle steers by a sum of sine harmonics, which makes smooth meandering curves.',
  section: 'Paths',
  tags: ['move.path.generator', 'trail', 'move.path.options.period', 'move.path.options.nbHarmonics'],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/curves/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
