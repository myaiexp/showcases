// pts example: Analyzer Bins And Smoothing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Analyzer Bins And Smoothing',
  summary:
    'Press Play to hear a sweeping sawtooth. The Bins and Smoothing controls call sound.analyze(size, minDb, maxDb, smooth) again, changing how many bars freqDomainTo returns and how much they blur over time.',
  section: 'Sound',
  tags: ['Sound.analyze', 'Sound.binSize', 'Sound.freqDomainTo', 'Sound.frequency', 'Sound.generate'],
  docs: ['repo/docs.md', 'repo/guide/md/_0800_Sound.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  audio: true,
  added: '2026-12-08',
});
