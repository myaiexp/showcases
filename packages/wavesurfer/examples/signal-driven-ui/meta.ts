// wavesurfer example: Signal Driven Controls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Signal Driven Controls',
  summary: 'A transport whose button label, enabled state and time label come only from state signals, with no on() handlers.',
  section: 'Reactive API',
  tags: ['getState', 'isPlaying', 'canPlay', 'duration', 'subscribe'],
  docs: ['repo/src/state/wavesurfer-state.ts', 'repo/src/wavesurfer.ts', 'repo/src/reactive/store.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
