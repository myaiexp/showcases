// wavesurfer example: BasePlugin Subclass
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'BasePlugin Subclass',
  summary: 'The class route: extend WaveSurfer.BasePlugin, override onInit, push to this.subscriptions, and emit your own events. It still works in v8, though deprecated.',
  section: 'Custom plugins',
  tags: ['BasePlugin', 'onInit', 'subscriptions', 'registerPlugin'],
  docs: ['repo/src/base-plugin.ts', 'repo/src/wavesurfer.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
