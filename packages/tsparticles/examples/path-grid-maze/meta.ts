// tsparticles example: Grid maze path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grid maze path',
  summary: 'With autoMaze the grid is cut into a random maze, and particles can only travel along its corridors.',
  section: 'Paths',
  tags: ['move.path.generator', 'trail', 'move.path.options.autoMaze'],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/grid/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
