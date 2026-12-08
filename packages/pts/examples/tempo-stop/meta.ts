// pts example: Tempo Stop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tempo Stop',
  summary:
    'Two walkers advance one step a beat. One stops itself by returning true from its callback, and the other is stopped from outside with tempo.stop and its name.',
  section: 'Animation',
  tags: ['Tempo.stop', 'named callback', 'return true'],
  docs: ['repo/guide/md/_0700_Animation.md', 'repo/docs.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
