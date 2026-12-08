// textmode-js example: Plugin instance extensions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugin instance extensions',
  summary:
    'A plugin uses defineExtension() to add a pulse() method and a beats accessor to the sketch and a setTint() method to layers. Calling t.pulse(1) makes a circle and a rotating square swell and fade, and the caption reads the beats accessor.',
  section: 'Plugins',
  tags: ['defineExtension', 'TextmodePlugin', 'TextmodePluginContext', 'plugins'],
  docs: ['repo/docs/plugins.md', 'repo/api/textmode.js/namespaces/plugins/interfaces/TextmodePluginContext.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
