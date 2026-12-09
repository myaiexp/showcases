// tsparticles example: Duration and delay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Container duration',
  summary:
    'duration is how many seconds a container lives. When it runs out the container destroys itself, so repeating the effect means loading a new one.',
  section: 'Root Options',
  tags: ['duration', 'Container.destroyed'],
  docs: ['repo/markdown/Options.md', 'repo/markdown/Container.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
