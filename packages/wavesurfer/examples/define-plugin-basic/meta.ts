// wavesurfer example: definePlugin Basics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'definePlugin Basics',
  summary: 'WaveSurfer.definePlugin("name", setup) builds a plugin from a function. Its ctx has the wavesurfer, a scope for listeners and an emit for its own events.',
  section: 'Custom plugins',
  tags: ['definePlugin', 'ctx.scope.listen', 'ctx.emit', 'plugin.on'],
  docs: ['repo/src/define-plugin.ts', 'repo/src/base-plugin.ts', 'repo/src/scope.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
