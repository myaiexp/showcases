// wavesurfer example: Load Phase Signal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Load Phase Signal',
  summary: 'loadPhase goes idle, fetching, decoding, ready (or error). A phase strip subscribes to it and lights up each step as it passes.',
  section: 'Reactive API',
  tags: ['loadPhase', 'subscribe', 'canPlay', 'isReady'],
  docs: ['repo/src/state/wavesurfer-state.ts', 'repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
