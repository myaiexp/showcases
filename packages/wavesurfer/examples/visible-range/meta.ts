// wavesurfer example: Visible Range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Visible Range',
  summary: 'getRenderer().getVisibleRange() is a signal of the time window on screen. It drives a bar showing where the window sits in the clip.',
  section: 'Reactive API',
  tags: ['getRenderer', 'getVisibleRange', 'setScrollTime'],
  docs: ['repo/src/renderer.ts', 'repo/src/wavesurfer.ts', 'repo/src/reactive/store.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
