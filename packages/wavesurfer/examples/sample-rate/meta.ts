// wavesurfer example: Sample Rate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sample Rate',
  summary: 'sampleRate sets the rate the clip is decoded at. It changes the data the waveform is drawn from, not playback.',
  section: 'Options',
  tags: ['sampleRate', 'getDecodedData', 'AudioBuffer'],
  docs: ['repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
