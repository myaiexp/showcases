// wavesurfer example: Spectrogram per Channel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spectrogram per Channel',
  summary:
    'A stereo clip with splitChannels on the Spectrogram plugin: one spectrogram per channel, or both averaged into one.',
  section: 'Spectrogram',
  tags: ['splitChannels', 'SpectrogramPlugin', 'setOptions'],
  docs: ['repo/README.md', 'repo/src/plugins/spectrogram.ts', 'repo/src/spectrogram-setup.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
