// wavesurfer example: Multitrack Desk
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multitrack Desk',
  summary: 'Four stacked waveforms, one stem each (drums, melody, stereo pad, sweeps), driven by one transport. Mute or fade any track, and a click on any waveform moves all four.',
  section: 'Highlights',
  tags: ['setTime', 'play', 'pause', 'setVolume', 'setMuted', 'interaction'],
  docs: ['repo/README.md', 'repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
