// wavesurfer example: FFT Size and Window Function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'FFT Size and Window Function',
  summary:
    'fftSamples and windowFunc chosen from menus: short windows sharpen the chords in time, long ones sharpen the pitch.',
  section: 'Spectrogram',
  tags: ['fftSamples', 'windowFunc', 'setOptions', 'SpectrogramPlugin'],
  docs: ['repo/README.md', 'repo/src/plugins/spectrogram.ts', 'repo/src/spectrogram-setup.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
