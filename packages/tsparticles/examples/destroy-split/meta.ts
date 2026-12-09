// tsparticles example: Split when destroyed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Split when destroyed',
  summary:
    'When a particle is removed, split spawns count new particles in its place. Here particles shrink away, and each leaves two small pieces.',
  section: 'Particles',
  tags: [
    'particles.destroy',
    'destroy.mode split',
    'destroy.split.count',
    'destroy.split.factor',
    'destroy.split.rate',
  ],
  docs: ['repo/markdown/Options/Particles/Destroy.md', 'repo/updaters/destroy/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
