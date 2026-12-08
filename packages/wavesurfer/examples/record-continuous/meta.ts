// wavesurfer example: Continuous Mic Waveform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Continuous Mic Waveform',
  summary:
    'The same synthetic stream drawn with continuousWaveform: nothing scrolls away, the picture fills left to right over continuousWaveformDuration.',
  section: 'Record',
  tags: ['RecordPlugin', 'renderMicStream', 'continuousWaveform', 'continuousWaveformDuration'],
  docs: ['repo/README.md', 'repo/src/plugins/record.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
