// pts example: Tempo Progress
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tempo Progress',
  summary:
    'The Animation guide\'s first Tempo. A square changes colour on every beat, and a circle changes colour and turns once every two beats, driven by the progress value.',
  section: 'Animation',
  tags: ['Tempo', 'Tempo.every', 'start', 'progress', 'Tempo.bpm'],
  docs: ['repo/guide/md/_0700_Animation.md', 'repo/docs.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
