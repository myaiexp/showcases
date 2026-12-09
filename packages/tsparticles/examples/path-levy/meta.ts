// tsparticles example: Levy flight path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Levy flight path',
  summary: 'A Levy flight: mostly short steps with the odd long jump, set by alpha.',
  section: 'Paths',
  tags: ['move.path.generator', 'trail', 'move.path.options.alpha', 'move.path.options.scale'],
  docs: [
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Particles/Move.md',
    'repo/paths/levy/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
