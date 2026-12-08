// pts example: Tempo BPM
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tempo BPM',
  summary:
    'A metronome pendulum whose speed follows the pointer\'s x position through tempo.bpm, from 30 to 220 beats a minute.',
  section: 'Animation',
  tags: ['Tempo.bpm', 'Tempo.ms', 'Num.mapToRange', 'Shaping.sineInOut'],
  docs: ['repo/guide/md/_0700_Animation.md', 'repo/docs.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
