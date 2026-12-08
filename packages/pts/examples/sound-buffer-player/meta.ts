// pts example: Loaded Sound Player
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Loaded Sound Player',
  summary:
    'A short arpeggio is rendered to a WAV Blob in code and loaded with Sound.load. Play and pause it with toggle, set the volume, and watch progress and the spectrum from freqDomainTo.',
  section: 'Sound',
  tags: ['Sound.load', 'Sound.toggle', 'Sound.progress', 'Sound.playable', 'Sound.volume', 'Sound.freqDomainTo'],
  docs: ['repo/docs.md', 'repo/guide/md/_0800_Sound.md', 'repo/src/Play.ts'],
  provenance: 'pure',
  audio: true,
  added: '2026-12-08',
});
