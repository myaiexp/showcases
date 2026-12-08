// wavesurfer example: Analyse Decoded Data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Analyse Decoded Data',
  summary: 'getDecodedData() hands back the AudioBuffer, which this example reads for its RMS loudness curve and clipping, drawn on a canvas of its own.',
  section: 'Methods',
  tags: ['getDecodedData', 'AudioBuffer', 'decode'],
  docs: ['repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
