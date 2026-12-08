// wavesurfer example: Overlay Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Overlay Plugin',
  summary: 'A definePlugin plugin that draws a canvas over the waveform, a fading trail behind the cursor, redrawn on every timeupdate.',
  section: 'Custom plugins',
  tags: ['definePlugin', 'getWrapper', 'timeupdate', 'ctx.scope'],
  docs: ['repo/src/define-plugin.ts', 'repo/src/wavesurfer.ts', 'repo/src/scope.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
