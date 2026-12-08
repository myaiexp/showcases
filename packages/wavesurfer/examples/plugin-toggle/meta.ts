// wavesurfer example: Register at Runtime
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Register at Runtime',
  summary: 'registerPlugin adds a plugin to a live instance and unregisterPlugin destroys it. getActivePlugins() lists what is attached.',
  section: 'Custom plugins',
  tags: ['registerPlugin', 'unregisterPlugin', 'getActivePlugins'],
  docs: ['repo/src/wavesurfer.ts', 'repo/src/define-plugin.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
