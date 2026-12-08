// wavesurfer example: Derived Signals
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Derived Signals',
  summary: 'progress, progressPercent, canPlay, isReady and isPaused are computed from the base signals, and update with them. Here they drive a meter.',
  section: 'Reactive API',
  tags: ['progress', 'progressPercent', 'canPlay', 'isPaused'],
  docs: ['repo/src/state/wavesurfer-state.ts', 'repo/src/reactive/store.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
