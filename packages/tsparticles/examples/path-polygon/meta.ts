// tsparticles example: Polygon path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Polygon path',
  summary: 'Particles walk in straight runs and turn by the polygon exterior angle, tracing pentagons.',
  section: 'Paths',
  tags: ['move.path.generator', 'trail', 'move.path.options.sides', 'move.path.options.turnSteps'],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/polygon/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
