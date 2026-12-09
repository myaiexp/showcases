// tsparticles example: Curl noise path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Curl noise path',
  summary: 'Curl noise follows the rotation of a noise field, so particles swirl in loops and never bunch up.',
  section: 'Paths',
  tags: ['move.path.generator', 'trail', 'move.path.options.speed', 'move.path.options.step'],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/curlNoise/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
