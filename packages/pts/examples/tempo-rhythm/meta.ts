// pts example: Tempo Rhythm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tempo Rhythm',
  summary:
    'A custom rhythm of 2, 2, 1, 1 beats drawn as four cells whose widths match their beats. The lit cell fills as its period progresses.',
  section: 'Animation',
  tags: ['Tempo.every', 'rhythm array', 'start', 'progress'],
  docs: ['repo/guide/md/_0700_Animation.md', 'repo/docs.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
