// wavesurfer example: Error Event
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Error Event',
  summary: 'loadBlob of a Blob that is not audio ends in the error event, with the failure shown, and a good clip reloads the waveform afterwards.',
  section: 'Events',
  tags: ['error', 'loadBlob', 'loadPhase'],
  docs: ['repo/src/wavesurfer.ts', 'repo/src/state/wavesurfer-state.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
