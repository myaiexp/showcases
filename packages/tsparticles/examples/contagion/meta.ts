// tsparticles example: An infection spreading through a crowd
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'An infection spreading through a crowd',
  summary:
    'The infection plugin as a tiny epidemic: two sick particles turn red, infect whoever drifts within reach, turn green while recovering and come back blue and catchable again.',
  section: 'Highlights',
  tags: ['infection', 'infection.stages', 'infection.cure', 'infection.infections', 'Container.refresh'],
  docs: [
    'repo/markdown/Options/Plugins/Infection.md',
    'repo/plugins/infection/README.md',
    'repo/markdown/Container.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
