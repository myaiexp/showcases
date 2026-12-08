// wavesurfer example: Scrolling Mic Waveform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scrolling Mic Waveform',
  summary:
    'renderMicStream fed by a synthetic MediaStream draws a moving window of the live level. A slider changes scrollingWaveformWindow.',
  section: 'Record',
  tags: ['RecordPlugin', 'renderMicStream', 'scrollingWaveform', 'scrollingWaveformWindow', 'MediaStream'],
  docs: ['repo/README.md', 'repo/src/plugins/record.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
