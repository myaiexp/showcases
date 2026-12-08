// wavesurfer example: Pre-decoded Peaks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pre-decoded Peaks',
  summary: 'peaks and duration draw a waveform without any url: the peaks come from the sample PCM, computed here in code. Nothing is fetched or decoded.',
  section: 'Options',
  tags: ['peaks', 'duration', 'exportPeaks'],
  docs: ['repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
