// tsparticles example: Silk smoke on a curl-noise field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Silk smoke on a curl-noise field',
  summary:
    'Hundreds of particles ride a curl-noise flow field while the trail plugin fades each frame instead of clearing it, so their paths draw themselves as streaks of silk.',
  section: 'Highlights',
  tags: ['move.path', 'curlNoise', 'trail', 'trail.length', 'trail.fill', 'color.animation'],
  docs: [
    'repo/paths/curlNoise/README.md',
    'repo/markdown/Options/Plugins/PathGenerators.md',
    'repo/markdown/Options/Plugins/Trail.md',
    'repo/plugins/trail/README.md',
    'repo/markdown/Options/Particles/Color.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
