// wavesurfer example: Spectrogram Studio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spectrogram Studio',
  summary:
    'A sweep-and-chords clip as a waveform over a spectrogram, drawn with a colour map built in code, labelled frequencies, a timeline, a hover time and regions naming each chirp and chord. Sliders redraw it with setOptions.',
  section: 'Highlights',
  tags: ['SpectrogramPlugin', 'colorMap', 'setOptions', 'scale', 'gainDB', 'labels', 'RegionsPlugin', 'TimelinePlugin', 'HoverPlugin'],
  docs: ['repo/README.md', 'repo/src/wavesurfer.ts', 'repo/src/plugins/spectrogram.ts', 'repo/src/spectrogram-setup.ts', 'repo/src/plugins/regions.ts', 'repo/src/plugins/timeline.ts', 'repo/src/plugins/hover.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
