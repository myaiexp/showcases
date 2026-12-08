// wavesurfer example: Envelope Points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Envelope Points',
  summary:
    'A draggable volume curve over the waveform. The player\'s volume follows it as the clip plays; volume-change reports the level.',
  section: 'Envelope',
  tags: ['EnvelopePlugin', 'points', 'lineColor', 'dragPointSize', 'volume-change', 'setVolume'],
  docs: ['repo/README.md', 'repo/src/plugins/envelope.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
