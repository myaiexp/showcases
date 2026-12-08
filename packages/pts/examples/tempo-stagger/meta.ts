// pts example: Tempo Stagger
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tempo Stagger',
  summary:
    'A row of dots follows one beat, each starting a little later than the one before. A slider sets the offset in milliseconds, and zero makes them move together.',
  section: 'Animation',
  tags: ['Tempo.every', 'progress offset', 'Shaping.cubicInOut', 'Num.cycle'],
  docs: ['repo/guide/md/_0700_Animation.md', 'repo/docs.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
