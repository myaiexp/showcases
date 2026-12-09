// tsparticles example: Spiral path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spiral path',
  summary: 'Each particle winds outward in a spiral up to a random radius.',
  section: 'Paths',
  tags: ['move.path.generator', 'trail', 'move.path.options.maxRadius', 'move.path.options.angularSpeed'],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/spiral/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
