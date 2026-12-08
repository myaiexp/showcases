// wavesurfer example: State Readout
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'State Readout',
  summary: 'getState() hands out signals. A readout built only from currentTime, isPlaying, volume, muted and scrollPosition, with no event handlers.',
  section: 'Reactive API',
  tags: ['getState', 'Signal.value', 'Signal.subscribe'],
  docs: ['repo/src/wavesurfer.ts', 'repo/src/state/wavesurfer-state.ts', 'repo/src/reactive/store.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
