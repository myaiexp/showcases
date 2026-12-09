// tsparticles example: Infection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Infection',
  summary:
    'The infection plugin starts with a few infected particles; each stage has a colour, a radius and a rate, and particles near an infected one catch the next stage in turn.',
  section: 'Plugins',
  tags: ['infection.infections', 'infection.stages', 'infection.cure', 'infection.delay'],
  docs: ['repo/markdown/Options/Plugins/Infection.md', 'repo/plugins/infection/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
